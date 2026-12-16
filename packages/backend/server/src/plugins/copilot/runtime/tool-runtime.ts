/* oxlint-disable import/no-cycle -- Tools can invoke nested prompts and semantic search. */
import { forwardRef, Inject, Injectable } from '@nestjs/common';

import { Config } from '../../../base';
import { DocReader, DocWriter } from '../../../core/doc';
import { PermissionAccess } from '../../../core/permission';
import { Models } from '../../../models';
import { DelegatedEditorService } from '../delegated/service';
import {
  type CopilotChatOptions,
  type CopilotChatTools,
  type PromptMessage,
} from '../providers/types';
import { ArtifactRetrievalService } from '../retrieval/artifact';
import { DocumentRetrievalService } from '../retrieval/document';
import {
  buildDatabaseHandlers,
  buildDocCanvasGetter,
  buildDocContentGetter,
  buildDocCreateHandler,
  buildDocEditTextHandler,
  buildDocMoveHandler,
  buildDocTrashHandler,
  buildDocumentSearch,
  buildDocUpdateHandler,
  buildDocUpdateMetaHandler,
  buildOrganizeHandlers,
  type CopilotTool,
  type CopilotToolSet,
  createArtifactReadTool,
  createArtifactSearchTool,
  createCodeArtifactTool,
  createCollectionCreateTool,
  createCollectionDeleteTool,
  createCollectionListTool,
  createCollectionUpdateTool,
  createConversationSummaryTool,
  createDatabaseColumnAddTool,
  createDatabaseColumnDeleteTool,
  createDatabaseColumnUpdateTool,
  createDatabaseCreateTool,
  createDatabaseReadTool,
  createDatabaseRowsAddTool,
  createDatabaseRowsDeleteTool,
  createDatabaseRowsUpdateTool,
  createDatabaseViewAddTool,
  createDatabaseViewDeleteTool,
  createDatabaseViewUpdateTool,
  createDocCanvasReadTool,
  createDocComposeTool,
  createDocCreateTool,
  createDocEditTextTool,
  createDocIconUpdateTool,
  createDocListRecentTool,
  createDocMoveTool,
  createDocReadTool,
  createDocRestoreTool,
  createDocSearchTool,
  createDocTagsUpdateTool,
  createDocTrashTool,
  createDocUpdateMetaTool,
  createDocUpdateTool,
  createExaCrawlTool,
  createExaSearchTool,
  createFolderCreateTool,
  createFolderDeleteTool,
  createFolderListTool,
  createFolderUpdateTool,
  createFrontendEditorStateTool,
  createFrontendNodesTool,
  createFrontendSelectionTool,
  createFrontendSnapshotTool,
  createSectionEditTool,
  createTagListTool,
} from '../tools';
import { PromptRuntime } from './prompt-runtime';
import { recordToolChanges } from './tool-changes';

export type ProviderSpecificToolResolver = (
  toolName: CopilotChatTools,
  model: string
) => [string, CopilotTool?] | undefined;

@Injectable()
export class ToolRuntime {
  constructor(
    private readonly config: Config,
    private readonly ac: PermissionAccess,
    private readonly docReader: DocReader,
    private readonly docWriter: DocWriter,
    private readonly models: Models,
    @Inject(forwardRef(() => PromptRuntime))
    private readonly promptRuntime: Pick<PromptRuntime, 'runText'>,
    private readonly retrieval: DocumentRetrievalService,
    private readonly artifactRetrieval: ArtifactRetrievalService,
    private readonly delegated: DelegatedEditorService
  ) {}

  async getTools(
    options: CopilotChatOptions,
    model: string,
    resolveProviderSpecificTool?: ProviderSpecificToolResolver
  ): Promise<CopilotToolSet> {
    const tools: CopilotToolSet = {};
    if (!options?.tools?.length) {
      return tools;
    }
    // Kamayuq (#33, etapa 5): pasar appendMessages. doc_compose manda ahí el pedido
    // de la persona; sin él, el modelo escribía "un artículo sobre esto" sin saber
    // sobre qué.
    const runPromptText = (
      promptName: string,
      params: Record<string, unknown>,
      promptOptions?: { appendMessages?: PromptMessage[] }
    ) =>
      this.promptRuntime.runText(promptName, params, {
        appendMessages: promptOptions?.appendMessages,
        providerOptions: {
          user: options.user,
          session: options.session,
          workspace: options.workspace,
          byokLeaseId: options.byokLeaseId,
          billingUnitId: options.billingUnitId,
          featureKind: options.featureKind,
        },
      });

    const documentScope =
      options.retrievalScope?.mode === 'required'
        ? {
            mode: 'selected' as const,
            allowedDocIds: options.retrievalScope.requiredDocIds,
          }
        : undefined;

    for (const tool of options.tools) {
      const toolDef = resolveProviderSpecificTool?.(tool, model);
      if (toolDef) {
        if (toolDef[1]) {
          tools[toolDef[0]] = toolDef[1];
        }
        continue;
      }

      // Kamayuq (#34): las herramientas de escritura están prendidas en todas
      // las versiones; cada una verifica los permisos de la persona.
      switch (tool) {
        case 'artifactRead': {
          tools.artifact_read = createArtifactReadTool(
            this.artifactRetrieval,
            options
          );
          break;
        }
        case 'artifactSearch': {
          tools.artifact_search = createArtifactSearchTool(
            this.artifactRetrieval,
            options
          );
          break;
        }
        case 'codeArtifact': {
          tools.code_artifact = createCodeArtifactTool(runPromptText);
          break;
        }
        case 'conversationSummary': {
          tools.conversation_summary = createConversationSummaryTool(
            options.session,
            runPromptText
          );
          break;
        }
        case 'docRead': {
          const getDoc = buildDocContentGetter(
            this.ac,
            this.docReader,
            this.models,
            documentScope
          );
          tools.doc_read = createDocReadTool(getDoc.bind(null, options));
          break;
        }
        case 'docCanvasRead': {
          const readCanvas = buildDocCanvasGetter(
            this.ac,
            this.docReader,
            this.models,
            documentScope
          );
          tools.doc_canvas_read = createDocCanvasReadTool(
            readCanvas.bind(null, options)
          );
          break;
        }
        case 'docSearch': {
          tools.doc_search = createDocSearchTool(
            buildDocumentSearch(this.retrieval, options, documentScope)
          );
          break;
        }
        case 'frontendGetEditorState': {
          if (this.delegated.getLease(options, 'frontend_get_editor_state')) {
            tools.frontend_get_editor_state = createFrontendEditorStateTool(
              this.delegated,
              options
            );
          }
          break;
        }
        case 'frontendReadSelection': {
          if (this.delegated.getLease(options, 'frontend_read_selection')) {
            tools.frontend_read_selection = createFrontendSelectionTool(
              this.delegated,
              options
            );
          }
          break;
        }
        case 'frontendReadNodes': {
          if (this.delegated.getLease(options, 'frontend_read_nodes')) {
            tools.frontend_read_nodes = createFrontendNodesTool(
              this.delegated,
              options
            );
          }
          break;
        }
        case 'frontendSnapshotDocument': {
          if (this.delegated.getLease(options, 'frontend_snapshot_document')) {
            tools.frontend_snapshot_document = createFrontendSnapshotTool(
              this.delegated,
              options
            );
          }
          break;
        }
        case 'docCreate': {
          const createDoc = buildDocCreateHandler(this.ac, this.docWriter);
          tools.doc_create = createDocCreateTool(createDoc.bind(null, options));
          break;
        }
        case 'docUpdate': {
          const updateDoc = buildDocUpdateHandler(this.ac, this.docWriter);
          tools.doc_update = createDocUpdateTool(updateDoc.bind(null, options));
          break;
        }
        case 'docUpdateMeta': {
          const updateDocMeta = buildDocUpdateMetaHandler(
            this.ac,
            this.docWriter
          );
          tools.doc_update_meta = createDocUpdateMetaTool(
            updateDocMeta.bind(null, options)
          );
          break;
        }
        case 'docEditText': {
          const editText = buildDocEditTextHandler(this.ac, this.docWriter);
          tools.doc_edit_text = createDocEditTextTool(
            editText.bind(null, options)
          );
          break;
        }
        case 'docMove': {
          const moveDoc = buildDocMoveHandler(this.ac, this.docWriter);
          tools.doc_move = createDocMoveTool(moveDoc.bind(null, options));
          break;
        }
        case 'docTrash': {
          const trashDoc = buildDocTrashHandler(this.ac, this.docWriter);
          tools.doc_trash = createDocTrashTool(trashDoc.bind(null, options));
          tools.doc_restore = createDocRestoreTool(
            trashDoc.bind(null, options)
          );
          break;
        }
        // Kamayuq (#34): carpetas de la barra lateral y páginas recientes.
        case 'organize': {
          const organize = buildOrganizeHandlers(
            this.ac,
            this.docWriter,
            this.models
          );
          tools.folder_list = createFolderListTool(
            organize.list.bind(null, options)
          );
          tools.folder_create = createFolderCreateTool(
            organize.create.bind(null, options)
          );
          tools.folder_update = createFolderUpdateTool(
            organize.update.bind(null, options)
          );
          tools.folder_delete = createFolderDeleteTool(
            organize.remove.bind(null, options)
          );
          tools.doc_list_recent = createDocListRecentTool(
            organize.recent.bind(null, options)
          );
          tools.tag_list = createTagListTool(organize.tags.bind(null, options));
          tools.doc_tags_update = createDocTagsUpdateTool(
            organize.tagDoc.bind(null, options)
          );
          tools.doc_icon_update = createDocIconUpdateTool(
            organize.setIcon.bind(null, options)
          );
          tools.collection_list = createCollectionListTool(
            organize.collections.bind(null, options)
          );
          tools.collection_create = createCollectionCreateTool(
            organize.createCollection.bind(null, options)
          );
          tools.collection_update = createCollectionUpdateTool(
            organize.updateCollection.bind(null, options)
          );
          tools.collection_delete = createCollectionDeleteTool(
            organize.deleteCollection.bind(null, options)
          );
          break;
        }
        // Kamayuq (#34): bases de datos.
        case 'dbRead': {
          const db = buildDatabaseHandlers(this.ac, this.docWriter);
          tools.db_read = createDatabaseReadTool(db.read.bind(null, options));
          break;
        }
        case 'dbWrite': {
          const db = buildDatabaseHandlers(this.ac, this.docWriter);
          tools.db_create = createDatabaseCreateTool(
            db.create.bind(null, options)
          );
          tools.db_rows_add = createDatabaseRowsAddTool(
            db.addRows.bind(null, options)
          );
          tools.db_rows_update = createDatabaseRowsUpdateTool(
            db.updateRows.bind(null, options)
          );
          tools.db_rows_delete = createDatabaseRowsDeleteTool(
            db.deleteRows.bind(null, options)
          );
          tools.db_column_add = createDatabaseColumnAddTool(
            db.addColumn.bind(null, options)
          );
          tools.db_column_update = createDatabaseColumnUpdateTool(
            db.updateColumn.bind(null, options)
          );
          tools.db_column_delete = createDatabaseColumnDeleteTool(
            db.deleteColumn.bind(null, options)
          );
          tools.db_view_add = createDatabaseViewAddTool(
            db.addView.bind(null, options)
          );
          tools.db_view_update = createDatabaseViewUpdateTool(
            db.updateView.bind(null, options)
          );
          tools.db_view_delete = createDatabaseViewDeleteTool(
            db.deleteView.bind(null, options)
          );
          break;
        }
        case 'webSearch': {
          tools.web_search_exa = createExaSearchTool(this.config);
          tools.web_crawl_exa = createExaCrawlTool(this.config);
          break;
        }
        case 'docCompose': {
          tools.doc_compose = createDocComposeTool(runPromptText);
          break;
        }
        case 'sectionEdit': {
          tools.section_edit = createSectionEditTool(runPromptText);
          break;
        }
      }
    }

    // Kamayuq (#34): queda registro de cada cambio que hace la IA.
    return recordToolChanges(
      tools,
      {
        workspaceId: options.workspace,
        userId: options.user,
        sessionId: options.session,
      },
      change => this.models.aiToolChange.create(change)
    );
  }
}
