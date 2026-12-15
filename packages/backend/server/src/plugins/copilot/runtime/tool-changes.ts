/**
 * Kamayuq (#34): registro de cada cambio que hace la IA.
 *
 * Envuelve las herramientas que escriben en el espacio de trabajo: cada vez que
 * una corre, queda una fila en `ai_tool_changes` con quién la pidió, la sesión,
 * la herramienta, sobre qué actuó, el resultado y cuánto tardó. No se guarda
 * el texto del pedido ni del cambio, ni el mensaje de error (solo su tipo).
 * Si el registro falla, la herramienta sigue igual.
 */
import { Logger } from '@nestjs/common';

import type { CreateAiToolChangeInput } from '../../../models';
import type { CopilotToolSet } from '../tools';

/** Las herramientas que cambian algo en el espacio de trabajo. */
export const WRITE_TOOLS = new Set([
  'doc_create',
  'doc_update',
  'doc_update_meta',
  'doc_edit_text',
  'doc_move',
  'doc_trash',
  'doc_restore',
  'doc_tags_update',
  'doc_icon_update',
  'folder_create',
  'folder_update',
  'folder_delete',
  'collection_create',
  'collection_update',
  'collection_delete',
  'db_create',
  'db_rows_add',
  'db_rows_update',
  'db_rows_delete',
  'db_column_add',
  'db_column_update',
  'db_column_delete',
  'db_view_add',
  'db_view_update',
  'db_view_delete',
]);

// El primer campo que aparezca dice sobre qué actuó la herramienta.
const TARGET_FIELDS = [
  'doc_id',
  'folder_id',
  'collection_id',
  'parent_doc_id',
] as const;

const logger = new Logger('AiToolChanges');

function targetOf(args: unknown): string | null {
  if (!args || typeof args !== 'object') return null;
  for (const field of TARGET_FIELDS) {
    const value = (args as Record<string, unknown>)[field];
    if (typeof value === 'string' && value) return value;
  }
  return null;
}

/** Tipo de error de un resultado de herramienta (`toolError`), o `null`. */
function errorOf(result: unknown): string | null {
  if (!result || typeof result !== 'object') return null;
  const value = result as Record<string, unknown>;
  if (value.type !== 'error') return null;
  return typeof value.name === 'string' ? value.name : 'Tool Failed';
}

export function recordToolChanges(
  tools: CopilotToolSet,
  context: { workspaceId?: string; userId?: string; sessionId?: string },
  record: (change: CreateAiToolChangeInput) => Promise<unknown>,
  now: () => number = Date.now
): CopilotToolSet {
  const { workspaceId, userId } = context;
  if (!workspaceId || !userId) return tools;

  const save = (
    change: Omit<
      CreateAiToolChangeInput,
      'workspaceId' | 'userId' | 'sessionId'
    >
  ) =>
    record({
      workspaceId,
      userId,
      sessionId: context.sessionId ?? null,
      ...change,
    }).catch((err: unknown) =>
      logger.warn(
        `Could not record the change of ${change.tool}: ${
          err instanceof Error ? err.message : String(err)
        }`
      )
    );

  for (const [name, tool] of Object.entries(tools)) {
    const execute = tool.execute;
    if (!WRITE_TOOLS.has(name) || !execute) continue;
    tools[name] = {
      ...tool,
      execute: async (args, options) => {
        const started = now();
        const targetId = targetOf(args);
        try {
          const result = await execute(args, options);
          const error = errorOf(result);
          await save({
            tool: name,
            targetId,
            status: error ? 'error' : 'success',
            error,
            durationMs: now() - started,
          });
          return result;
        } catch (err) {
          await save({
            tool: name,
            targetId,
            status: 'error',
            error: 'Unexpected error',
            durationMs: now() - started,
          });
          throw err;
        }
      },
    };
  }
  return tools;
}
