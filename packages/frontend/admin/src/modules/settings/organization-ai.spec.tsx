/**
 * @vitest-environment happy-dom
 */
import { ByokModelInput, ByokModelOutput } from '@affine/graphql';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import {
  ORGANIZATION_AI_TASKS,
  OrganizationAiTasksInput,
  profileProblem,
} from './organization-ai';

vi.mock('@affine/admin/use-query', () => ({
  useQuery: () => ({
    data: {
      aiModelCatalog: {
        providers: [
          {
            provider: 'gemini',
            models: [
              {
                modelId: 'gemini-3.7-flash',
                displayName: 'Gemini 3.7 Flash',
                recommended: true,
                capabilities: [
                  {
                    input: [ByokModelInput.text, ByokModelInput.audio],
                    output: [ByokModelOutput.text, ByokModelOutput.structured],
                  },
                ],
              },
            ],
          },
        ],
      },
    },
  }),
}));

afterEach(cleanup);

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

  // Kamayuq (#33): sin modelo elegido, la tarea usa Automático; si ningún
  // modelo activo sirve para ella, se marca en rojo.
  test('tasks without a usable model are marked', () => {
    render(
      <OrganizationAiTasksInput
        defaultValue={{}}
        onChange={() => {}}
        moduleConfig={{
          providers: {
            profiles: [
              {
                id: 'g',
                type: 'gemini',
                enabled: true,
                models: ['gemini-3.7-flash'],
                config: { apiKey: 'k' },
              },
            ],
          },
        }}
      />
    );
    expect(screen.queryByTestId('organization-ai-task-chat-empty')).toBeNull();
    expect(
      screen.queryByTestId('organization-ai-task-transcription-empty')
    ).toBeNull();
    expect(
      screen.getByTestId('organization-ai-task-embedding-empty')
    ).not.toBeNull();
    expect(
      screen.getByTestId('organization-ai-task-image-empty')
    ).not.toBeNull();
  });
});
