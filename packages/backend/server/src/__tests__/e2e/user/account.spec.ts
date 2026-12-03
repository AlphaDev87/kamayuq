import {
  deleteAccountMutation,
  disableUserMutation,
  getCurrentUserQuery,
} from '@affine/graphql';
import { WorkspaceMemberStatus } from '@prisma/client';

import { WorkspaceRole } from '../../../models';
import { app, e2e, Mockers } from '../test';

const admin = await app.create(Mockers.User, {
  feature: 'administrator',
});

// Los workspaces del usuario se borran en el handler de user.deleted, que
// corre de forma asíncrona.
async function workspaceDeleted(id: string) {
  for (let i = 0; i < 50; i++) {
    if (!(await app.models.workspace.get(id))) return true;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  return false;
}

// kamayuq: se puede borrar la cuenta salvo que sea dueña de un workspace con
// otros miembros activos. Los workspaces donde está sola se borran con ella.

e2e('should be able to delete account', async t => {
  const user = await app.signup();
  const user2 = await app.create(Mockers.User);
  const soloWs = await app.create(Mockers.Workspace, {
    owner: user,
  });
  // user es colaborador en un workspace de user2: no bloquea el borrado
  const otherWs = await app.create(Mockers.Workspace, {
    owner: user2,
  });
  await app.create(Mockers.WorkspaceUser, {
    workspaceId: otherWs.id,
    userId: user.id,
  });

  await app.gql({
    query: deleteAccountMutation,
  });

  // assert session removed
  const { currentUser } = await app.gql({
    query: getCurrentUserQuery,
  });

  t.is(currentUser, null);

  // assert login failed
  const res = await app.login(user);
  t.is(res.status, 400);
  t.like(res.body, {
    message: `Wrong user email or password: ${user.email}`,
  });

  // el workspace donde estaba sola se borra; el de user2 sigue
  t.true(await workspaceDeleted(soloWs.id));
  t.truthy(await app.models.workspace.get(otherWs.id));
  t.is(await app.models.workspaceUser.get(otherWs.id, user.id), null);
});

e2e(
  'should not delete account if owns a workspace with other members',
  async t => {
    const user = await app.signup();
    const member = await app.create(Mockers.User);
    const ws = await app.create(Mockers.Workspace, {
      owner: user,
    });
    await app.create(Mockers.WorkspaceUser, {
      workspaceId: ws.id,
      userId: member.id,
    });

    await t.throwsAsync(
      app.gql({
        query: deleteAccountMutation,
      }),
      {
        message:
          'Cannot delete account. You own one or more workspaces with other members. Please transfer ownership or delete them first.',
      }
    );
    t.truthy(await app.models.workspace.get(ws.id));
  }
);

e2e(
  'should delete account when owned workspace only has pending invitations',
  async t => {
    const user = await app.signup();
    const invitee = await app.create(Mockers.User);
    const ws = await app.create(Mockers.Workspace, {
      owner: user,
    });
    await app.create(Mockers.WorkspaceUser, {
      workspaceId: ws.id,
      userId: invitee.id,
      status: WorkspaceMemberStatus.Pending,
    });

    await t.notThrowsAsync(
      app.gql({
        query: deleteAccountMutation,
      })
    );
    t.true(await workspaceDeleted(ws.id));
  }
);

e2e('should register deleted account again', async t => {
  const user = await app.signup();
  await app.gql({
    query: deleteAccountMutation,
  });

  const res = await app.POST('/api/auth/sign-in').send({
    email: user.email,
  });
  t.is(res.status, 200);
  t.like(await app.mails.waitFor('SignUp'), {
    to: user.email,
  });
});

e2e('should ban account', async t => {
  const user = await app.create(Mockers.User);

  await app.login(admin);

  const { banUser } = await app.gql({
    query: disableUserMutation,
    variables: {
      id: user.id,
    },
  });

  t.is(banUser.disabled, true);
});

e2e('should ban account with pending workspace invitation', async t => {
  const owner = await app.create(Mockers.User);
  const user = await app.create(Mockers.User);
  const workspace = await app.create(Mockers.Workspace, { owner });

  await app.models.workspaceInvitation.set(
    workspace.id,
    user.id,
    WorkspaceRole.Collaborator,
    WorkspaceMemberStatus.Pending,
    { inviterId: owner.id }
  );

  await app.login(admin);

  const { banUser } = await app.gql({
    query: disableUserMutation,
    variables: {
      id: user.id,
    },
  });

  t.is(banUser.disabled, true);
});

e2e('should not login banned account', async t => {
  const user = await app.create(Mockers.User);

  await app.login(admin);

  await app.gql({
    query: disableUserMutation,
    variables: {
      id: user.id,
    },
  });
  await app.logout();

  const res = await app.login(user);
  t.is(res.status, 400);
  t.like(res.body, {
    message: `Wrong user email or password: ${user.email}`,
  });
});

e2e('should not signup banned account', async t => {
  const user = await app.create(Mockers.User);

  await app.login(admin);

  await app.gql({
    query: disableUserMutation,
    variables: {
      id: user.id,
    },
  });

  const res = await app.POST('/api/auth/sign-in').send({
    email: user.email,
  });

  t.is(res.status, 400);
  t.like(res.body, {
    message: `Wrong user email or password: ${user.email}`,
  });
});
