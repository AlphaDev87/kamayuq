/**
 * @vitest-environment happy-dom
 */
import { ByokModelInput, ByokModelOutput } from '@affine/graphql';
import { describe, expect, test } from 'vitest';

import { ORGANIZATION_AI_TASKS, profileProblem } from './organization-ai';

const model = (input: ByokModelInput[], output: ByokModelOutput[]) =>
  ({
    modelId: 'm',
    displayName: 'm',
    recommended: false,
    capabilities: [{ input, output }],
  }) as never;

describe('organization AI', () => {
  test('a provider needs a key and at least one model', () => {
    expect(
      profileProblem({ id: 'a', type: 'gemini', models: ['x'], config: {} })
    ).toMatch(/API key/);
    expect(
      profileProblem({
        id: 'a',
        type: 'gemini',
        models: [],
        config: { apiKey: 'k' },
      })
    ).toMatch(/model/);
    expect(
      profileProblem({
        id: 'a',
        type: 'gemini',
        models: ['x'],
        config: { apiKey: 'k' },
      })
    ).toBeUndefined();
  });

  test('each task offers only models that can do it', () => {
    const fits = (key: string, m: never) =>
      ORGANIZATION_AI_TASKS.find(task => task.key === key)!.fits(m);
    const flash = model(
      [ByokModelInput.text, ByokModelInput.audio],
      [ByokModelOutput.text, ByokModelOutput.structured]
    );
    const embedding = model([ByokModelInput.text], [ByokModelOutput.embedding]);
    expect(fits('chat', flash)).toBe(true);
    expect(fits('transcription', flash)).toBe(true);
    expect(fits('embedding', flash)).toBe(false);
    expect(fits('rerank', flash)).toBe(false);
    expect(fits('embedding', embedding)).toBe(true);
    expect(fits('chat', embedding)).toBe(false);
  });
});
