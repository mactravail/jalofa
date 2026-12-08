import type { Locale } from "@/lib/i18n/config";

/**
 * Texte écrit dans les trois langues, à côté du code (pages Jalofa Moov) :
 *
 *   const t = pickText(locale);
 *   t("Envoyer", "Spedire", "Send")
 *
 * L'anglais n'existe que sur les pages Moov (cf. `localeSupportsPath`) :
 * le 3e argument est obligatoire, pour qu'un oubli se voie à la compilation.
 */
export type PickText = (fr: string, it: string, en: string) => string;

export function pickText(locale: Locale): PickText {
  return (fr, it, en) => (locale === "it" ? it : locale === "en" ? en : fr);
}
