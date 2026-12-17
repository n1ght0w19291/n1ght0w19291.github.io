import { LANGUAGES, LOCALE } from '../../config/ui';

export function resolveLocale(lang?: string) {
  return lang && lang in LANGUAGES ? LANGUAGES[lang as keyof typeof LANGUAGES] : LOCALE;
}
