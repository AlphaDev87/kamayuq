// kamayuq: the menus of blocksuite are written in English. The app provides a
// translator so the visible names (and the search inside a menu) follow the
// user's language; untranslated names are shown as they are.
let translator: (text: string) => string = text => text;

export const setMenuTranslator = (fn: (text: string) => string) => {
  translator = fn;
};

export const menuT = (text: string): string => {
  if (!text) return text;
  return translator(text);
};
