import "server-only";

import { redirect } from "next/navigation";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { defaultRules } from "./rules.ts";
import type { CommercialReport, CommercialSource } from "./types.ts";

/** Avant la migration 20261209000003, la base ne renvoie ni règles ni taux Jalofa ;
 *  avant 20261212000001, ni le type du commercial (= télétravail). */
export function withDefaults(source: CommercialSource): CommercialSource {
  const kind = source.commercial?.kind ?? "remote";
  return {
    ...source,
    commercial: { ...source.commercial, kind },
    rules: source.rules?.length ? source.rules : [defaultRules(kind)],
    jalofaPercent: Number(source.jalofaPercent ?? 10),
  };
}

const PAGE = "/logistic/commercial";

export type CommercialLoad =
  | { kind: "ok"; source: CommercialSource; now: Date }
  | { kind: "denied"; message: string };

/**
 * Seul point d'entrée des données de l'espace commercial : le commercial
 * connecté, lu par `logistic_commercial_dashboard()` (migration 20261209000001
 * du projet Logistic) et ses déclarations (`logistic_commercial_my_reports`).
 * La base vérifie elle-même que la personne est un commercial actif et ne
 * renvoie que SES filleuls, courses, avis, déclarations et versements.
 * Pas de données fictives : si la base ne répond pas, la page le dit.
 */
export async function loadCommercial(): Promise<CommercialLoad> {
  if (!isSupabaseConfigured()) {
    return { kind: "denied", message: "Impossible de charger vos chiffres pour le moment. Réessayez dans un instant." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/connexion?redirect=${encodeURIComponent(PAGE)}`);

  // Les fonctions ne sont pas encore dans database.types.ts : appels non typés.
  const untyped = supabase as unknown as {
    rpc: (f: string) => PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }>;
  };
  const [{ data, error }, rep] = await Promise.all([
    untyped.rpc("logistic_commercial_dashboard"),
    untyped.rpc("logistic_commercial_my_reports"),
  ]);
  if (error) {
    return {
      kind: "denied",
      message:
        error.code === "42501"
          ? "Cet espace est réservé aux commerciaux Jalofa Moov. Demandez à Jalofa d'activer votre compte."
          : "Impossible de charger vos chiffres pour le moment. Réessayez dans un instant.",
    };
  }
  // Sans les déclarations, les gains seraient faux : on n'affiche rien.
  if (rep.error) {
    console.error("[commercial] déclarations", rep.error.message);
    return { kind: "denied", message: "Impossible de charger vos chiffres pour le moment. Réessayez dans un instant." };
  }

  const raw = data as CommercialSource & { now: string };
  const { now, ...source } = raw;
  const reports = (rep.data as CommercialReport[] | null) ?? [];
  return { kind: "ok", source: withDefaults({ ...source, reports }), now: new Date(now) };
}
