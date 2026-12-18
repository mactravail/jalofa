import "server-only";

import { redirect } from "next/navigation";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { MOCK_NOW, MOCK_REPORTS, MOCK_SOURCE } from "./mock-data.ts";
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
  | { kind: "ok"; source: CommercialSource; now: Date; isDemo: boolean }
  | { kind: "denied"; message: string };

/**
 * Seul point d'entrée des données de l'espace commercial.
 *
 * - `?demo=1` : données fictives (./mock-data.ts), pour montrer la page.
 * - sinon : le commercial connecté, lu par la fonction serveur
 *   `logistic_commercial_dashboard()` (migration 20261209000001 du projet
 *   Logistic). Elle vérifie elle-même que la personne est un commercial actif
 *   et ne renvoie que SES filleuls, courses, avis et versements.
 * Les calculs (./rules.ts) sont les mêmes dans les deux cas.
 */
export async function loadCommercial(demo: boolean): Promise<CommercialLoad> {
  if (demo || !isSupabaseConfigured()) {
    return { kind: "ok", source: { ...MOCK_SOURCE, reports: MOCK_REPORTS }, now: MOCK_NOW, isDemo: true };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/connexion?redirect=${encodeURIComponent(PAGE)}`);

  // La fonction n'est pas encore dans database.types.ts : appel non typé.
  const untyped = supabase as unknown as {
    rpc: (f: string) => PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }>;
  };
  const { data, error } = await untyped.rpc("logistic_commercial_dashboard");
  if (error) {
    return {
      kind: "denied",
      message:
        error.code === "42501"
          ? "Cet espace est réservé aux commerciaux Jalofa Moov. Demandez à Jalofa d'activer votre compte."
          : "Impossible de charger vos chiffres pour le moment. Réessayez dans un instant.",
    };
  }

  const raw = data as CommercialSource & { now: string };
  const { now, ...source } = raw;
  const reports = await loadReports(false);
  return { kind: "ok", source: withDefaults({ ...source, reports }), now: new Date(now), isDemo: false };
}

/**
 * Déclarations du commercial connecté (12 derniers mois, la plus récente
 * d'abord). Liste vide si la base ne répond pas : la page reste utilisable.
 */
export async function loadReports(demo: boolean): Promise<CommercialReport[]> {
  if (demo || !isSupabaseConfigured()) return MOCK_REPORTS;
  const supabase = (await createClient()) as unknown as {
    rpc: (f: string) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };
  const { data, error } = await supabase.rpc("logistic_commercial_my_reports");
  if (error) {
    console.error("[commercial] déclarations", error.message);
    return [];
  }
  return (data as CommercialReport[] | null) ?? [];
}
