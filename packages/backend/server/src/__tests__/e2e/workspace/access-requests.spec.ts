import {
  accessRequestsQuery,
  accessRequestWorkspacesQuery,
  approveAccessRequestMutation,
  changePasswordMutation,
  declineAccessRequestMutation,
  requestAccessMutation,
  resendAccessRequestMutation,
  setEnableAccessRequestsMutation,
} from '@affine/graphql';
import { faker } from '@faker-js/faker';

import { Models, WorkspaceMemberStatus } from '../../../models';
import { Mockers } from '../../mocks';
import { app, e2e } from '../test';

// Kamayuq (#35): solicitud de acceso con aprobación.

async function openWorkspace() {
  const owner = await app.create(Mockers.User);
  const workspace = await app.create(Mockers.Workspace, {
    owner: { id: owner.id },
  });
  await app.login(owner);
  await app.gql({
    query: setEnableAccessRequestsMutation,
    variables: { id: workspace.id, enableAccessRequests: true },
  });
  await app.logout();
  return { owner, workspace };
}

async function ask(workspaceId: string, email: string, name = 'Ana Pérez') {
  app.resetRateLimit();
  return await app.gql({
    query: requestAccessMutation,
    variables: {
      input: { workspaceId, email, name, reason: 'Me invitó Juan' },
    },
  });
}

const sent = (name: string) =>
  app.mails.send.getCalls().filter(call => call.args[0].name === name);

async function pendingOf(workspaceId: string) {
  return await app.get(Models).workspace.get(workspaceId);
}

e2e('only open workspaces are listed and accept requests', async t => {
  const closedOwner = await app.create(Mockers.User);
  const closed = await app.create(Mockers.Workspace, {
    owner: { id: closedOwner.id },
  });
  const { workspace } = await openWorkspace();

  const { accessRequestWorkspaces } = await app.gql({
    query: accessRequestWorkspacesQuery,
  });
  const ids = new Set(accessRequestWorkspaces.map(w => w.id));
  t.true(ids.has(workspace.id));
  t.false(ids.has(closed.id));

  await t.throwsAsync(ask(closed.id, faker.internet.email()), {
    message: /no recibe solicitudes/,
  });
  t.truthy(await pendingOf(workspace.id));
});

e2e('a request notifies the person and the reviewers, once', async t => {
  const { owner, workspace } = await openWorkspace();
  const email = faker.internet.email().toLowerCase();
  app.mails.send.resetHistory();

  t.true((await ask(workspace.id, email.toUpperCase())).requestAccess);
  t.true((await ask(workspace.id, email)).requestAccess, 'same answer');

  const received = sent('AccessRequestReceived');
  t.is(received.length, 1, 'a repeated request does not mail again');
  t.is(received[0].args[0].to, email);
  t.true(
    sent('AccessRequestReview').some(call => call.args[0].to === owner.email)
  );

  await app.login(owner);
  const { accessRequests } = await app.gql({
    query: accessRequestsQuery,
    variables: { workspaceId: workspace.id },
  });
  t.is(accessRequests.length, 1);
  t.like(accessRequests[0], { email, status: 'pending', name: 'Ana Pérez' });
});

e2e('only reviewers can see and decide requests', async t => {
  const { owner, workspace } = await openWorkspace();
  await ask(workspace.id, faker.internet.email());

  const stranger = await app.create(Mockers.User);
  await app.login(stranger);
  await t.throwsAsync(
    app.gql({
      query: accessRequestsQuery,
      variables: { workspaceId: workspace.id },
    })
  );

  await app.login(owner);
  await t.throwsAsync(
    app.gql({ query: accessRequestsQuery, variables: {} }),
    undefined,
    'every workspace is only for server admins'
  );

  const admin = await app.create(Mockers.User, { feature: 'administrator' });
  await app.login(admin);
  const { accessRequests } = await app.gql({
    query: accessRequestsQuery,
    variables: {},
  });
  t.true(accessRequests.some(r => r.workspaceId === workspace.id));

  await app.login(stranger);
  const id = accessRequests.find(r => r.workspaceId === workspace.id)!.id;
  await t.throwsAsync(
    app.gql({ query: approveAccessRequestMutation, variables: { id } })
  );
});

e2e(
  'approving creates the account, adds the member and sends the password link',
  async t => {
    const { owner, workspace } = await openWorkspace();
    const email = faker.internet.email().toLowerCase();
    await ask(workspace.id, email);

    await app.login(owner);
    const [request] = (
      await app.gql({
        query: accessRequestsQuery,
        variables: { workspaceId: workspace.id },
      })
    ).accessRequests;
    app.mails.send.resetHistory();
    await app.gql({
      query: approveAccessRequestMutation,
      variables: { id: request.id },
    });
    await t.throwsAsync(
      app.gql({
        query: approveAccessRequestMutation,
        variables: { id: request.id },
      }),
      { message: /ya fue decidida/ }
    );

    const models = app.get(Models);
    const user = await models.user.getUserByEmail(email);
    t.truthy(user);
    t.is(user!.emailVerifiedAt, null);
    t.is(
      (await models.workspaceUser.get(workspace.id, user!.id))?.status,
      WorkspaceMemberStatus.Accepted
    );

    const [mail] = sent('AccessRequestApproved');
    t.is(mail.args[0].to, email);
    t.is((mail.args[0].props as any).linkDays, 7);
    const link = new URL((mail.args[0].props as any).url);
    t.is(link.pathname, '/auth/setPassword');

    // Resend gives a new link; the old one still works until it is used.
    await app.gql({
      query: resendAccessRequestMutation,
      variables: { id: request.id },
    });
    t.is(sent('AccessRequestApproved').length, 2);

    // Choosing the password verifies the email and completes the request.
    await app.logout();
    await app.gql({
      query: changePasswordMutation,
      variables: {
        token: link.searchParams.get('token')!,
        userId: link.searchParams.get('userId')!,
        newPassword: 'una-clave-larga-123',
      },
    });
    t.truthy((await models.user.get(user!.id))?.emailVerifiedAt);

    await app.login(owner);
    const [done] = (
      await app.gql({
        query: accessRequestsQuery,
        variables: { workspaceId: workspace.id },
      })
    ).accessRequests;
    t.is(done.status, 'completed');
    await t.throwsAsync(
      app.gql({
        query: resendAccessRequestMutation,
        variables: { id: request.id },
      }),
      { message: /no está esperando/ }
    );
  }
);

e2e('declining tells the person and does not create an account', async t => {
  const { owner, workspace } = await openWorkspace();
  const email = faker.internet.email().toLowerCase();
  await ask(workspace.id, email);

  await app.login(owner);
  const [request] = (
    await app.gql({
      query: accessRequestsQuery,
      variables: { workspaceId: workspace.id, status: ['pending'] },
    })
  ).accessRequests;
  app.mails.send.resetHistory();
  await app.gql({
    query: declineAccessRequestMutation,
    variables: { id: request.id },
  });

  t.is(sent('AccessRequestDeclined')[0].args[0].to, email);
  t.is(await app.get(Models).user.getUserByEmail(email), null);
});

e2e('a member who asks again is told they already have access', async t => {
  const { owner, workspace } = await openWorkspace();
  app.mails.send.resetHistory();
  await ask(workspace.id, owner.email);

  t.is(sent('AccessRequestReceived').length, 0);
  t.is(sent('AccessRequestHasAccess')[0].args[0].to, owner.email.toLowerCase());

  await app.login(owner);
  const { accessRequests } = await app.gql({
    query: accessRequestsQuery,
    variables: { workspaceId: workspace.id },
  });
  t.is(accessRequests.length, 0);
});

// Kamayuq (#73): aviso en la campana para quienes revisan.
e2e('reviewers get an in-app notice that closes once decided', async t => {
  const admin = await app.create(Mockers.User, { feature: 'administrator' });
  const { owner, workspace } = await openWorkspace();
  const email = faker.internet.email().toLowerCase();
  await ask(workspace.id, email, 'Luz Gómez');

  const models = app.get(Models);
  const unread = async (userId: string) =>
    (await models.notification.findManyByUserId(userId)).filter(
      n => n.type === 'AccessRequestReview'
    );

  const [ownerNotice] = await unread(owner.id);
  t.truthy(ownerNotice, 'the owner is notified');
  t.like(ownerNotice.body, {
    workspaceId: workspace.id,
    name: 'Luz Gómez',
    email,
    target: 'workspace',
  });
  const adminNotice = (await unread(admin.id)).find(
    n => (n.body as { workspaceId: string }).workspaceId === workspace.id
  );
  t.like(
    adminNotice?.body,
    { target: 'admin' },
    'server admins review it in the admin panel'
  );

  await app.login(owner);
  const { accessRequests } = await app.gql({
    query: accessRequestsQuery,
    variables: { workspaceId: workspace.id },
  });
  await app.gql({
    query: declineAccessRequestMutation,
    variables: { id: accessRequests[0].id },
  });

  t.is((await unread(owner.id)).length, 0, 'decided: no longer pending');
  t.falsy(
    (await unread(admin.id)).find(
      n =>
        (n.body as { accessRequestId: string }).accessRequestId ===
        accessRequests[0].id
    ),
    'the other reviewers see it as read too'
  );
});
