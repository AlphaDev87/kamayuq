import { app } from 'electron';

/**
 * Text for the native menus (application menu, tray), which live outside the
 * web app and its translations: Spanish when the system language is Spanish,
 * English otherwise. Call it after the app is ready.
 */
export function t(es: string, en: string) {
  return app.getLocale().toLowerCase().startsWith('es') ? es : en;
}
