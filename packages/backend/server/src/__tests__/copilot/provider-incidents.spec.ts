import ava from 'ava';

import { AiProviderIncidentService } from '../../plugins/copilot/incidents';

const test = ava;

const incident = {
  provider: 'gemini',
  model: 'gemini-3.7-flash',
  kind: 'schema_field_rejected',
  field: 'exclusiveMinimum',
  tool: 'doc_canvas_read',
  autoFixed: true,
  detail: 'Unknown name "exclusiveMinimum"',
  occurredAt: Date.parse('2026-12-12T20:40:00Z'),
};

function setup(options: { mailFails?: boolean } = {}) {
  const created: unknown[] = [];
  const mails: Array<{ to: string; props: any }> = [];
  const models = {
    aiProviderIncident: {
      create: async (input: unknown) => created.push(input),
      adminEmails: async () => ['admin@example.org', 'otra@example.org'],
      rejectedFields: async () => [],
    },
  };
  const mailer = {
    trySend: async (command: { to: string; props: any }) => {
      if (options.mailFails) throw new Error('smtp down');
      mails.push(command);
      return true;
    },
  };
  const url = { link: (path: string) => `https://kamayuq.test${path}` };
  const service = new AiProviderIncidentService(
    models as any,
    mailer as any,
    url as any
  );
  return { service, created, mails };
}

// Kamayuq (#33): cada incidente queda en la base y se avisa por mail a cada admin.
test('an incident is saved and emailed to every administrator', async t => {
  const { service, created, mails } = setup();
  await (service as any).record(incident);

  t.like(created[0], {
    provider: 'gemini',
    field: 'exclusiveMinimum',
    tool: 'doc_canvas_read',
    autoFixed: true,
  });
  t.deepEqual((created[0] as any).occurredAt, new Date(incident.occurredAt));
  t.deepEqual(
    mails.map(mail => mail.to),
    ['admin@example.org', 'otra@example.org']
  );
  t.like(mails[0].props, {
    field: 'exclusiveMinimum',
    autoFixed: true,
    url: 'https://kamayuq.test/admin/settings',
  });
});

test('a mail failure does not lose the incident', async t => {
  const { service, created } = setup({ mailFails: true });
  await t.notThrowsAsync((service as any).record(incident));
  t.is(created.length, 1);
});
