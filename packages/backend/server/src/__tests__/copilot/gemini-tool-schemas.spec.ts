import '../../plugins/copilot/runtime/prompt-runtime';

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import ava from 'ava';

import { ToolRuntime } from '../../plugins/copilot/runtime/tool-runtime';
import { ensureToolJsonSchema } from '../../plugins/copilot/tools';

const test = ava;

// Kamayuq (#33): contrato de los esquemas de herramientas con Gemini.
//
// Este test guarda los JSON Schema de todas las herramientas del chat en un
// archivo que lee un test de Rust (gemini_schema.rs). Ese test pasa cada
// esquema por el adaptador de Gemini y falla si queda un campo que Gemini no
// acepta. Si cambia una herramienta, regenerar el archivo con
// UPDATE_TOOL_SCHEMAS=1 y correr los tests de Rust.
const FIXTURE = fileURLToPath(
  new URL(
    '../../../../native/src/runtime/backend_runtime/copilot/tool_schemas.json',
    import.meta.url
  )
);

const ALL_TOOLS = [
  'artifactRead',
  'artifactSearch',
  'codeArtifact',
  'conversationSummary',
  'docRead',
  'docCanvasRead',
  'docSearch',
  'frontendGetEditorState',
  'frontendReadSelection',
  'frontendReadNodes',
  'frontendSnapshotDocument',
  'docCreate',
  'docUpdate',
  'docUpdateMeta',
  'docEditText',
  'docMove',
  'docTrash',
  'dbRead',
  'dbWrite',
  'organize',
  'webSearch',
  'docCompose',
  'sectionEdit',
];

test('the tool schemas file for the Gemini contract test is up to date', async t => {
  const runtime = new ToolRuntime(
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    { runText: async () => '' } as any,
    {} as any,
    {} as any,
    { getLease: () => ({}) } as any
  );
  const tools = await runtime.getTools(
    { tools: ALL_TOOLS, user: 'u1', workspace: 'w1' } as any,
    'model'
  );
  const schemas = Object.fromEntries(
    Object.keys(tools)
      .sort()
      .map(name => [name, ensureToolJsonSchema(tools[name], name)])
  );
  const content = JSON.stringify(schemas, null, 2) + '\n';

  if (process.env.UPDATE_TOOL_SCHEMAS) {
    writeFileSync(FIXTURE, content);
  }
  t.true(Object.keys(schemas).length > 10);
  // Se compara el contenido, no el texto: el formateador reacomoda el archivo.
  t.deepEqual(
    JSON.parse(readFileSync(FIXTURE, 'utf8')),
    JSON.parse(content),
    'Las herramientas cambiaron: regenerar con UPDATE_TOOL_SCHEMAS=1'
  );
});
