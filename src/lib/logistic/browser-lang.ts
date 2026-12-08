import "server-only";

import { headers } from "next/headers";

import type { Locale } from "@/lib/i18n/config";

/**
 * Langue des pages ouvertes depuis l'app Jalofa Moov avec une adresse fixe
 * (retour de paiement, lien de parrainage) : celle du téléphone, comme l'app —
 * français, italien ou anglais si c'est la première langue du navigateur,
 * sinon français (08/12/2026 : anglais ajouté).
 */
export async function browserLang(): Promise<Locale> {
  const accept = (await headers()).get("accept-language") ?? "";
  const first = accept.split(",")[0]?.trim().toLowerCase() ?? "";
  if (first.startsWith("it")) return "it";
  if (first.startsWith("en")) return "en";
  return "fr";
}
