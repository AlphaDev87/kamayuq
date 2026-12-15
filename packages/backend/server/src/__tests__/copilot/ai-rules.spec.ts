import test from 'ava';

import type { Config } from '../../base';
import { PromptService } from '../../plugins/copilot/prompt';

// Kamayuq (#38): reglas de la IA escritas en el panel de admin.

const RULES = 'Escribí en español rioplatense, con voseo.';

function service(rules: string) {
  const config = { copilot: { rules } } as unknown as Config;
  return { config, prompts: new PromptService(config) };
}

async function render(prompts: PromptService, name: string) {
  const prompt = await prompts.get(name);
  if (!prompt) throw new Error(`missing prompt ${name}`);
  return prompts.finish(prompt, { content: 'hola' });
}

async function renderChat(prompts: PromptService) {
  const prompt = await prompts.get('Chat With AFFiNE AI');
  if (!prompt) throw new Error('missing chat prompt');
  return prompts.renderSession(prompt, [{ role: 'user', content: 'hola' }], {});
}

test('chat adds the rules after the built-in instructions', async t => {
  const base = await renderChat(service('').prompts);
  const withRules = await renderChat(service(RULES).prompts);

  const system = withRules.find(message => message.role === 'system');
  const baseSystem = base.find(message => message.role === 'system');
  t.truthy(system && baseSystem);
  t.true(system!.content.startsWith(baseSystem!.content));
  t.true(system!.content.includes('<organization_rules>'));
  t.true(system!.content.trimEnd().endsWith(`${RULES}\n</organization_rules>`));
  // Solo cambia el mensaje de sistema.
  t.deepEqual(
    withRules.filter(message => message.role !== 'system'),
    base.filter(message => message.role !== 'system')
  );
});

test('actions on selected text get the rules', async t => {
  const messages = await render(
    service(RULES).prompts,
    'Improve writing for it'
  );
  t.true(
    messages.some(
      message => message.role === 'system' && message.content.includes(RULES)
    )
  );
});

test('internal and fixed-format prompts do not get the rules', async t => {
  const { prompts } = service(RULES);
  for (const name of [
    'Summary as title',
    'Conversation Summary',
    'Summarize the meeting structured',
    'Transcript audio structured',
  ]) {
    const messages = await render(prompts, name);
    t.false(
      messages.some(message => message.content.includes(RULES)),
      name
    );
  }
});

test('empty rules change nothing', async t => {
  const base = await render(service('').prompts, 'Improve writing for it');
  const blank = await render(
    service('  \n ').prompts,
    'Improve writing for it'
  );
  t.deepEqual(blank, base);
});

test('a change in the rules applies to the next request', async t => {
  const { config, prompts } = service('');
  const before = await render(prompts, 'Improve writing for it');
  t.false(before.some(message => message.content.includes(RULES)));

  config.copilot.rules = RULES;
  const after = await render(prompts, 'Improve writing for it');
  t.true(after.some(message => message.content.includes(RULES)));
});
