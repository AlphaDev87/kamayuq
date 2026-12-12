/**
 * @vitest-environment happy-dom
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

const data = vi.hoisted(() => ({ incidents: [] as unknown[] }));

vi.mock('@affine/admin/use-query', () => ({
  useQuery: () => ({ data: { aiProviderIncidents: data.incidents } }),
}));

import { AiProviderIncidents } from './ai-provider-incidents';

describe('AiProviderIncidents', () => {
  afterEach(() => {
    cleanup();
    data.incidents = [];
  });

  test('says when there are no incidents', () => {
    render(<AiProviderIncidents />);
    expect(screen.getByTestId('ai-provider-incidents-empty')).toBeTruthy();
  });

  test('shows what was fixed and what needs a fix', () => {
    data.incidents = [
      {
        id: '1',
        provider: 'gemini',
        model: 'gemini-3.7-flash',
        kind: 'schema_field_rejected',
        field: 'exclusiveMinimum',
        tool: 'doc_canvas_read',
        autoFixed: true,
        detail: 'Unknown name "exclusiveMinimum"',
        occurredAt: '2026-12-12T20:40:00.000Z',
      },
      {
        id: '2',
        provider: 'gemini',
        model: null,
        kind: 'request_rejected',
        field: null,
        tool: null,
        autoFixed: false,
        detail: 'Function call is missing a thought_signature',
        occurredAt: '2026-12-12T20:41:00.000Z',
      },
    ];
    render(<AiProviderIncidents />);
    const rows = screen.getAllByTestId('ai-provider-incident');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('Fixed automatically');
    expect(rows[0].textContent).toContain(
      'Removed field “exclusiveMinimum” from doc_canvas_read'
    );
    expect(rows[1].textContent).toContain('Needs a fix');
    expect(rows[1].textContent).toContain('thought_signature');
  });
});
