import { app, Menu } from 'electron';

import { isMacOS } from '../../shared/utils';
import { t } from '../i18n';
import { logger, revealLogFile } from '../logger';
import { uiSubjects } from '../ui/subject';
import { checkForUpdates } from '../updater';
import {
  addTab,
  initAndShowMainWindow,
  reloadView,
  showMainWindow,
  switchTab,
  switchToNextTab,
  switchToPreviousTab,
  undoCloseTab,
  WebContentViewsManager,
} from '../windows-manager';
import { popupManager } from '../windows-manager/popup';
import { WorkerManager } from '../worker/pool';
import { applicationMenuSubjects } from './subject';

// Unique id for menuitems
const MENUITEM_NEW_PAGE = 'affine:new-page';

export function createApplicationMenu() {
  const isMac = isMacOS();

  // Electron menu cannot be modified
  // You have to copy the complete default menu template event if you want to add a single custom item
  // See https://www.electronjs.org/docs/latest/api/menu#examples
  const template = [
    // { role: 'appMenu' }
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              {
                label: t(
                  `Acerca de ${app.getName()}`,
                  `About ${app.getName()}`
                ),
                click: async () => {
                  await showMainWindow();
                  applicationMenuSubjects.openInSettingModal$.next({
                    activeTab: 'about',
                  });
                },
              },
              { type: 'separator' },
              { role: 'services', label: t('Servicios', 'Services') },
              { type: 'separator' },
              {
                role: 'hide',
                label: t(`Ocultar ${app.getName()}`, `Hide ${app.getName()}`),
              },
              { role: 'hideOthers', label: t('Ocultar otros', 'Hide Others') },
              { role: 'unhide', label: t('Mostrar todo', 'Show All') },
              { type: 'separator' },
              {
                role: 'quit',
                label: t(`Salir de ${app.getName()}`, `Quit ${app.getName()}`),
              },
            ],
          },
        ]
      : []),
    // { role: 'fileMenu' }
    {
      label: t('Archivo', 'File'),
      submenu: [
        {
          id: MENUITEM_NEW_PAGE,
          label: t('Nuevo documento', 'New Doc'),
          accelerator: isMac ? 'Cmd+N' : 'Ctrl+N',
          click: async () => {
            await initAndShowMainWindow();
            // fixme: if the window is just created, the new page action will not be triggered
            applicationMenuSubjects.newPageAction$.next('default');
          },
        },
      ],
    },
    // { role: 'editMenu' }
    {
      label: t('Edición', 'Edit'),
      submenu: [
        { role: 'undo', label: t('Deshacer', 'Undo') },
        { role: 'redo', label: t('Rehacer', 'Redo') },
        { type: 'separator' },
        { role: 'cut', label: t('Cortar', 'Cut') },
        { role: 'copy', label: t('Copiar', 'Copy') },
        { role: 'paste', label: t('Pegar', 'Paste') },
        ...(isMac
          ? [
              {
                role: 'pasteAndMatchStyle',
                label: t('Pegar con el mismo estilo', 'Paste and Match Style'),
              },
              { role: 'delete', label: t('Eliminar', 'Delete') },
              { role: 'selectAll', label: t('Seleccionar todo', 'Select All') },
              { type: 'separator' },
              {
                label: t('Voz', 'Speech'),
                submenu: [
                  {
                    role: 'startSpeaking',
                    label: t('Iniciar locución', 'Start Speaking'),
                  },
                  {
                    role: 'stopSpeaking',
                    label: t('Detener locución', 'Stop Speaking'),
                  },
                ],
              },
            ]
          : [
              { role: 'delete', label: t('Eliminar', 'Delete') },
              { type: 'separator' },
              { role: 'selectAll', label: t('Seleccionar todo', 'Select All') },
            ]),
      ],
    },
    // { role: 'viewMenu' }
    {
      label: t('Ver', 'View'),
      submenu: [
        {
          label: t('Recargar', 'Reload'),
          accelerator: 'CommandOrControl+R',
          click() {
            reloadView().catch(console.error);
          },
        },
        {
          role: 'windowMenu',
          label: t('Ventana', 'Window'),
        },
        {
          label: t('Abrir herramientas de desarrollo', 'Open devtools'),
          accelerator: isMac ? 'Cmd+Option+I' : 'Ctrl+Shift+I',
          click: () => {
            const workerContents = Array.from(
              WorkerManager.instance.workers.values()
            ).map(
              worker => [worker.key, worker.browserWindow.webContents] as const
            );

            const tabs = Array.from(
              WebContentViewsManager.instance.tabViewsMap
            ).map(view => {
              const isActive = WebContentViewsManager.instance.isActiveTab(
                view[0]
              );
              return [
                view[0] + (isActive ? ' (active)' : ''),
                view[1].webContents,
              ] as const;
            });

            const popups = Array.from(popupManager.popupWindows$.value.values())
              .filter(popup => popup.browserWindow)
              .map(popup => {
                // oxlint-disable-next-line no-non-null-assertion
                return [popup.type, popup.browserWindow!.webContents] as const;
              });

            const allWebContents = [
              ['tabs', tabs],
              ['workers', workerContents],
              ['popups', popups],
            ] as const;

            Menu.buildFromTemplate(
              allWebContents.flatMap(([type, contents]) => {
                return [
                  {
                    label: type,
                    enabled: false,
                  },
                  ...contents.map(([id, webContents]) => ({
                    label: id,
                    click: () => {
                      webContents.openDevTools({
                        mode: 'undocked',
                      });
                    },
                  })),
                  { type: 'separator' },
                ];
              })
            ).popup();
          },
        },
        { type: 'separator' },
        { role: 'resetZoom', label: t('Tamaño real', 'Actual Size') },
        { role: 'zoomIn', label: t('Acercar', 'Zoom In') },
        ...(!isMacOS()
          ? [{ role: 'zoomIn', accelerator: 'Ctrl+=', visible: false }]
          : []),
        { role: 'zoomOut', label: t('Alejar', 'Zoom Out') },
        { type: 'separator' },
        {
          role: 'togglefullscreen',
          label: t('Pantalla completa', 'Toggle Full Screen'),
        },
        { type: 'separator' },
        {
          label: t('Nueva pestaña', 'New tab'),
          accelerator: 'CommandOrControl+T',
          click() {
            logger.info('New tab with shortcut');
            addTab().catch(console.error);
          },
        },
        {
          label: t('Cerrar pestaña', 'Close tab'),
          accelerator: 'CommandOrControl+W',
          click() {
            logger.info('Close view with shortcut');
            // tell the active workbench to close the current view
            uiSubjects.onCloseView$.next();
          },
        },
        {
          label: t('Reabrir pestaña cerrada', 'Reopen closed tab'),
          accelerator: 'CommandOrControl+Shift+T',
          click() {
            logger.info('Undo close tab with shortcut');
            undoCloseTab().catch(console.error);
          },
        },
        ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => {
          const shortcut = `CommandOrControl+${n}`;
          const listener = () => {
            switchTab(n);
          };
          return {
            acceleratorWorksWhenHidden: true,
            label: t(`Ir a la pestaña ${n}`, `Switch to tab ${n}`),
            accelerator: shortcut,
            click: listener,
            visible: false,
          };
        }),
        {
          label: t('Pestaña siguiente', 'Next tab'),
          accelerator: 'Control+Tab',
          click: () => {
            switchToNextTab();
          },
        },
        {
          label: t('Pestaña anterior', 'Previous tab'),
          accelerator: 'Control+Shift+Tab',
          click: () => {
            switchToPreviousTab();
          },
        },
        {
          label: 'Switch to next tab (mac 2)',
          accelerator: 'Alt+Command+]',
          visible: false,
          click: () => {
            switchToNextTab();
          },
        },
        {
          label: 'Switch to previous tab (mac 2)',
          accelerator: 'Alt+Command+[',
          visible: false,
          click: () => {
            switchToPreviousTab();
          },
        },
      ],
    },
    {
      role: 'help',
      label: t('Ayuda', 'Help'),
      submenu: [
        {
          label: t(
            'Abrir Kamayuq en el navegador',
            'Open Kamayuq in the browser'
          ),
          click: async () => {
            // oxlint-disable-next-line no-var-requires
            const { shell } = require('electron');
            await shell.openExternal(BUILD_CONFIG.serverUrl);
          },
        },
        {
          label: t('Abrir el registro', 'Open log file'),
          click: async () => {
            await revealLogFile();
          },
        },
        {
          label: t('Buscar actualizaciones', 'Check for Updates'),
          click: async () => {
            await initAndShowMainWindow();
            await checkForUpdates();
          },
        },
      ],
    },
  ];

  // @ts-expect-error: The snippet is copied from Electron official docs.
  //                   It's working as expected. No idea why it contains type errors.
  //                   Just ignore for now.
  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  return menu;
}
