import type { PromptMessage } from '../providers/types';

/**
 * Kamayuq (#38): reglas de la IA que escriben los administradores en el panel
 * de admin (`copilot.rules`). Se suman al final del mensaje de sistema, después
 * de las instrucciones base, que dicen lo que la IA puede hacer y tienen
 * prioridad.
 *
 * No se aplican a las tareas internas ni a las de formato fijo, donde una regla
 * de estilo puede romper la salida que espera el servidor. Los prompts sin
 * mensaje de sistema (imágenes) tampoco las reciben.
 */
export const PROMPTS_WITHOUT_RULES = new Set([
  'Transcript audio',
  'Transcript audio structured',
  'Summarize the meeting structured',
  'Conversation Summary',
  'Summary as title',
]);

const RULES_HEADER =
  "Organization rules, written by this workspace's administrators. Follow them " +
  'unless they conflict with the instructions above, which always take ' +
  'precedence (what you can do, safety, tools and output format).';

export function withOrganizationRules(
  promptName: string,
  messages: PromptMessage[],
  rules: string | undefined
): PromptMessage[] {
  const text = rules?.trim();
  if (!text || PROMPTS_WITHOUT_RULES.has(promptName)) return messages;

  const index = messages.findIndex(message => message.role === 'system');
  if (index === -1) return messages;

  const system = messages[index];
  const result = [...messages];
  result[index] = {
    ...system,
    content: `${system.content}\n\n<organization_rules>\n${RULES_HEADER}\n\n${text}\n</organization_rules>`,
  };
  return result;
}
