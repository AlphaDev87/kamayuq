/**
 * @vitest-environment happy-dom
 */
import { describe, expect, test } from 'vitest';

import {
  linkPagesInAnswer,
  pagesLinkedIn,
  registerLinkedPages,
} from '../text-renderer';

// Kamayuq (#34): los enlaces a páginas de la respuesta llevan a esas páginas.
describe('linkPagesInAnswer', () => {
  const origin = 'https://staging.kamayuq.com.ar';

  test('page links point to the page in the current workspace', () => {
    expect(
      linkPagesInAnswer(
        'Ver [Resumen](doc:WPiMF0qd_-4) y [Acta](/workspace/ws-1/a1), [web](https://example.com) y [otra](/workspace/ws-2/b2).',
        'ws-1',
        origin
      )
    ).toBe(
      `Ver [Resumen](${origin}/workspace/ws-1/WPiMF0qd_-4) y [Acta](${origin}/workspace/ws-1/a1), [web](https://example.com) y [otra](/workspace/ws-2/b2).`
    );
  });
});

describe('page links in the rendered answer', () => {
  test('become mentions of the page, not web links', async () => {
    const { markDownToDoc } = await import('../../../utils');
    const { docLinkBaseURLMiddleware } =
      await import('@blocksuite/affine/shared/adapters');
    const answer = linkPagesInAnswer(
      'Ver [Resumen](doc:abc123).',
      'ws-1',
      window.location.origin
    );
    const doc = await markDownToDoc(answer, [docLinkBaseURLMiddleware('ws-1')]);
    const deltas = doc
      .getBlocksByFlavour('affine:paragraph')
      .flatMap(block => (block.model as any).props.text.toDelta());
    expect(deltas).toContainEqual(
      expect.objectContaining({
        attributes: expect.objectContaining({
          reference: expect.objectContaining({
            type: 'LinkedPage',
            pageId: 'abc123',
          }),
        }),
      })
    );
  });
});

describe('linked pages of the answer', () => {
  const origin = 'https://staging.kamayuq.com.ar';

  test('are read from the converted answer, only in this workspace', () => {
    const answer = linkPagesInAnswer(
      'Ver [Resumen \\[v2\\]](doc:abc123), [otra vez](doc:abc123), [web](https://example.com) y [ajena](/workspace/ws-2/b2).',
      'ws-1',
      origin
    );
    expect([...pagesLinkedIn(answer, 'ws-1', origin)]).toEqual([
      ['abc123', 'Resumen [v2]'],
    ]);
  });

  test('are known to the answer, so mentions do not look deleted', async () => {
    const { markDownToDoc } = await import('../../../utils');
    const doc = await markDownToDoc('Hola');
    registerLinkedPages(doc, new Map([['page-xyz', 'Resumen']]));
    registerLinkedPages(doc, new Map([['page-xyz', 'Otro']]));
    expect(doc.workspace.meta.getDocMeta('page-xyz')).toMatchObject({
      id: 'page-xyz',
      title: 'Resumen',
    });
  });
});
