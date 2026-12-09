import { notify } from '@affine/component';
import { DebugLogger } from '@affine/debug';
import {
  getOrCreateI18n,
  i18nCompletenesses,
  type Language,
  SUPPORTED_LANGUAGES,
} from '@affine/i18n';
import { effect, Entity, fromPromise, LiveData } from '@toeverything/infra';
import { catchError, EMPTY, exhaustMap } from 'rxjs';

import type { GlobalCache } from '../../storage';

export type LanguageInfo = {
  key: Language;
  name: string;
  originalName: string;
  completeness: number;
};

const logger = new DebugLogger('i18n');

/**
 * kamayuq only ships en and es. A language saved before (es-AR, fr, ...) maps
 * to its base language when supported (es-AR -> es), otherwise to en.
 */
export function normalizeLanguage(language: string | undefined): Language {
  if (!language) {
    return 'en';
  }
  if (language in SUPPORTED_LANGUAGES) {
    return language as Language;
  }
  const base = language.split('-')[0];
  return base in SUPPORTED_LANGUAGES ? (base as Language) : 'en';
}

/**
 * Kamayuq: sin idioma guardado, el primero del navegador que la app tenga
 * (es-AR -> es). Si ninguno está, normalizeLanguage cae en en.
 */
export function browserLanguage(
  languages: readonly string[] | undefined = globalThis.navigator?.languages
): string | undefined {
  return languages?.find(
    language =>
      language in SUPPORTED_LANGUAGES ||
      language.split('-')[0] in SUPPORTED_LANGUAGES
  );
}

function mapLanguageInfo(saved?: string): LanguageInfo {
  const language = normalizeLanguage(saved);
  const languageInfo = SUPPORTED_LANGUAGES[language];

  return {
    key: language,
    name: languageInfo.name,
    originalName: languageInfo.originalName,
    completeness: i18nCompletenesses[language],
  };
}

export class I18n extends Entity {
  private readonly i18n = getOrCreateI18n();

  get i18next() {
    return this.i18n;
  }

  readonly currentLanguageKey$ = LiveData.from(
    this.cache.watch<Language>('i18n_lng'),
    undefined
  );

  readonly currentLanguage$ = this.currentLanguageKey$
    .distinctUntilChanged()
    .map(mapLanguageInfo);

  readonly languageList: Array<LanguageInfo> = Object.keys(
    SUPPORTED_LANGUAGES
  ).map(language => mapLanguageInfo(language));

  constructor(private readonly cache: GlobalCache) {
    super();
    this.i18n.on('languageChanged', (language: Language) => {
      this.applyDocumentLanguage(language);
      this.cache.set('i18n_lng', language);
    });
  }

  init() {
    const language = normalizeLanguage(
      this.currentLanguageKey$.value ?? browserLanguage()
    );
    this.applyDocumentLanguage(language);
    this.changeLanguage(language);
  }

  private applyDocumentLanguage(language: Language) {
    document.documentElement.lang = language;
    document.documentElement.dir = SUPPORTED_LANGUAGES[language]?.rtl
      ? 'rtl'
      : 'ltr';
  }

  changeLanguage = effect(
    exhaustMap((language: string) =>
      fromPromise(() => this.i18n.changeLanguage(language)).pipe(
        catchError(error => {
          notify({
            theme: 'error',
            title: 'Failed to change language',
            message: 'Error occurs when loading language files',
          });

          logger.error('Failed to change language', error);

          return EMPTY;
        })
      )
    )
  );
}
