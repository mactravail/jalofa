import "server-only";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { logisticAdminDb as db, logisticRows as rows } from "@/lib/logistic/data";
import { withDefaults } from "./data.ts";
import type { CommercialKind, CommercialReport, CommercialSource, RuleSet } from "./types.ts";

/**
 * Lectures de l'admin « Commerciaux » (migration 20261209000001 du projet
 * Logistic). Les fonctions logistic_admin_* vérifient elles-mêmes is_admin() ;
 * les lectures directes passent par logisticAdminDb, qui ne renvoie rien si
 * l'appelant n'est pas admin.
 */

type Rpc = { rpc: (f: string, a?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }> };

async function rpc(fn: string, args?: Record<string, unknown>) {
  if (!isSupabaseConfigured()) return { data: null, error: { message: "Base non connectée" } };
  const supabase = (await createClient()) as unknown as Rpc;
  return supabase.rpc(fn, args);
}

export type CommercialListRow = {
  user_id: string;
  display_name: string;
  code: string | null;
  is_active: boolean;
  referees: number;
  active_referees: number;
  last_payout_at: string | null;
  reviews_to_check: number;
  /** Filleuls dont la période de commission finit dans 14 jours / est finie. */
  ending_soon: number;
  ended: number;
  /** Absent avant la migration 20261212000001 = télétravail. */
  kind?: CommercialKind;
  email?: string | null;
};

export async function listCommercials(): Promise<CommercialListRow[]> {
  const { data, error } = await rpc("logistic_admin_commercials");
  if (error) {
    console.error("[commercial] liste", error.message);
    return [];
  }
  const list = (data as CommercialListRow[]) ?? [];
  const c = await db();
  if (!c) return list;
  return Promise.all(
    list.map(async (row) => ({
      ...row,
      email: (await c.auth.admin.getUserById(row.user_id)).data.user?.email ?? null,
    })),
  );
}

/** Mêmes données que l'espace du commercial, lues par l'admin. */
export async function getCommercialForAdmin(id: string): Promise<{ source: CommercialSource; now: Date } | null> {
  const { data, error } = await rpc("logistic_admin_commercial_dashboard", { p_commercial: id });
  if (error || !data) {
    if (error) console.error("[commercial] fiche", error.message);
    return null;
  }
  const { now, ...source } = data as CommercialSource & { now: string };
  // Les déclarations vérifiées comptent dans les gains (et donc dans le
  // montant d'un versement) : sans elles, on ne calcule rien.
  const reports = await reportsOf(id);
  if (!reports) return null;
  return { source: withDefaults({ ...source, reports }), now: new Date(now) };
}

/** Déclarations d'un commercial, au format de son espace. `null` si la lecture échoue. */
async function reportsOf(commercialId: string): Promise<CommercialReport[] | null> {
  const c = await db();
  if (!c) return null;
  const { data, error } = await c
    .from("logistic_commercial_reports")
    .select("id, month, reviews_count, clients_count, note, proof_paths, status, submitted_at, checked_at, reviews_ok, clients_ok, reject_reason")
    .eq("commercial_id", commercialId);
  if (error) {
    console.error("[commercial] déclarations", error.message);
    return null;
  }
  type Row = {
    id: string; month: string; reviews_count: number; clients_count: number; note: string | null; proof_paths: string[] | null;
    status: CommercialReport["status"]; submitted_at: string; checked_at: string | null;
    reviews_ok: number | null; clients_ok: number | null; reject_reason: string | null;
  };
  return ((data as Row[] | null) ?? []).map((r) => ({
    id: r.id,
    month: r.month.slice(0, 7),
    reviews: r.reviews_count,
    clients: r.clients_count,
    note: r.note,
    proofCount: r.proof_paths?.length ?? 0,
    status: r.status,
    submittedAt: r.submitted_at,
    checkedAt: r.checked_at,
    reviewsOk: r.reviews_ok,
    clientsOk: r.clients_ok,
    rejectReason: r.reject_reason,
  }));
}

export type ReviewToCheck = {
  id: string;
  store: "google_play" | "app_store";
  submitted_at: string;
  commercial_id: string;
  commercial_name: string;
  referee_name: string;
  referee_phone: string;
  proof_url: string | null;
};

/** Avis en attente de vérification (tous commerciaux, ou un seul). */
export async function listReviewsToCheck(commercialId?: string): Promise<ReviewToCheck[]> {
  const c = await db();
  if (!c) return [];
  let q = c
    .from("logistic_commercial_reviews")
    .select("id, store, submitted_at, commercial_id, referee_id, proof_path")
    .eq("status", "submitted")
    .order("submitted_at", { ascending: true })
    .limit(200);
  if (commercialId) q = q.eq("commercial_id", commercialId);
  const list = await rows<{ id: string; store: ReviewToCheck["store"]; submitted_at: string; commercial_id: string; referee_id: string; proof_path: string }>(q);
  if (list.length === 0) return [];

  const ids = [...new Set(list.map((r) => r.referee_id))];
  const comIds = [...new Set(list.map((r) => r.commercial_id))];
  const [senders, couriers, coms] = await Promise.all([
    rows<{ id: string; display_name: string; phone: string }>(c.from("logistic_senders").select("id, display_name, phone").in("id", ids)),
    rows<{ id: string; full_name: string; phone: string }>(c.from("logistic_couriers").select("id, full_name, phone").in("id", ids)),
    rows<{ user_id: string; display_name: string }>(c.from("logistic_commercials").select("user_id, display_name").in("user_id", comIds)),
  ]);
  const person = new Map<string, { name: string; phone: string }>();
  for (const x of couriers) person.set(x.id, { name: x.full_name, phone: x.phone });
  for (const x of senders) person.set(x.id, { name: x.display_name, phone: x.phone });
  const comName = new Map(coms.map((x) => [x.user_id, x.display_name]));

  return Promise.all(
    list.map(async (r) => {
      const { data: s } = await c.storage.from("logistic-commercial-proofs").createSignedUrl(r.proof_path, 600);
      const p = person.get(r.referee_id);
      return {
        id: r.id,
        store: r.store,
        submitted_at: r.submitted_at,
        commercial_id: r.commercial_id,
        commercial_name: comName.get(r.commercial_id) ?? "?",
        referee_name: p?.name ?? "Compte sans fiche",
        referee_phone: p?.phone ?? "",
        proof_url: s?.signedUrl ?? null,
      };
    }),
  );
}

/** Retrouve un compte par son e-mail (fonction logistic_admin_find_user_by_email). */
export async function findUserByEmail(email: string): Promise<{ id: string; name: string | null } | null> {
  const { data, error } = await rpc("logistic_admin_find_user_by_email", { p_email: email });
  if (error) {
    console.error("[commercial] e-mail", error.message);
    return null;
  }
  const row = (data as { user_id: string; name: string | null }[] | null)?.[0];
  return row ? { id: row.user_id, name: row.name } : null;
}

/** Versions des règles de chaque type (la dernière = en vigueur) et commission de Jalofa. */
export async function getCommercialRules(): Promise<{ byKind: Record<CommercialKind, RuleSet[]>; jalofaPercent: number } | null> {
  const { data, error } = await rpc("logistic_admin_commercial_rules");
  if (error || !data) {
    if (error) console.error("[commercial] règles", error.message);
    return null;
  }
  const d = data as { versions: RuleSet[]; byKind?: Record<CommercialKind, RuleSet[]>; jalofaPercent: number };
  return { byKind: d.byKind ?? { remote: d.versions, field: [] }, jalofaPercent: d.jalofaPercent };
}

export type ReportForAdmin = {
  id: string;
  commercial_id: string;
  commercial_name: string;
  /** « AAAA-MM ». */
  month: string;
  reviews: number;
  clients: number;
  note: string | null;
  status: "submitted" | "verified" | "rejected";
  submitted_at: string;
  checked_at: string | null;
  reviews_ok: number | null;
  clients_ok: number | null;
  reject_reason: string | null;
  proof_urls: string[];
  /** Ce que la base compte pour ce mois, pour comparer. */
  counted: { referees: number; reviewsSent: number; reviewsVerified: number };
};

/**
 * Déclarations des commerciaux (migration 20261218000001) : à vérifier
 * (`status: "submitted"`), ou toutes celles d'un commercial. Chaque
 * déclaration vient avec ses captures (URL signées 10 min) et ce que la base
 * compte ce mois-là : filleuls inscrits, avis Store déposés et vérifiés.
 */
export async function listReports(opts: { commercialId?: string; toCheckOnly?: boolean }): Promise<ReportForAdmin[]> {
  const c = await db();
  if (!c) return [];
  let q = c
    .from("logistic_commercial_reports")
    .select("id, commercial_id, month, reviews_count, clients_count, note, proof_paths, status, submitted_at, checked_at, reviews_ok, clients_ok, reject_reason")
    .order("submitted_at", { ascending: !!opts.toCheckOnly })
    .limit(200);
  if (opts.toCheckOnly) q = q.eq("status", "submitted");
  if (opts.commercialId) q = q.eq("commercial_id", opts.commercialId);
  const list = await rows<{
    id: string;
    commercial_id: string;
    month: string;
    reviews_count: number;
    clients_count: number;
    note: string | null;
    proof_paths: string[] | null;
    status: ReportForAdmin["status"];
    submitted_at: string;
    checked_at: string | null;
    reviews_ok: number | null;
    clients_ok: number | null;
    reject_reason: string | null;
  }>(q);
  if (list.length === 0) return [];

  const comIds = [...new Set(list.map((r) => r.commercial_id))];
  const months = list.map((r) => r.month).sort();
  const from = `${months[0].slice(0, 7)}-01T00:00:00Z`;
  const [coms, refs, revs] = await Promise.all([
    rows<{ user_id: string; display_name: string }>(c.from("logistic_commercials").select("user_id, display_name").in("user_id", comIds)),
    rows<{ referrer_id: string; created_at: string }>(
      c.from("logistic_referrals").select("referrer_id, created_at").in("referrer_id", comIds).gte("created_at", from).limit(10000),
    ),
    rows<{ commercial_id: string; submitted_at: string; status: string }>(
      c.from("logistic_commercial_reviews").select("commercial_id, submitted_at, status").in("commercial_id", comIds).gte("submitted_at", from).limit(10000),
    ),
  ]);
  const comName = new Map(coms.map((x) => [x.user_id, x.display_name]));

  return Promise.all(
    list.map(async (r) => {
      const month = r.month.slice(0, 7);
      const inMonth = (iso: string) => iso.slice(0, 7) === month;
      const mine = revs.filter((v) => v.commercial_id === r.commercial_id && inMonth(v.submitted_at));
      const paths = r.proof_paths ?? [];
      const signed = paths.length ? (await c.storage.from("logistic-commercial-proofs").createSignedUrls(paths, 600)).data ?? [] : [];
      return {
        id: r.id,
        commercial_id: r.commercial_id,
        commercial_name: comName.get(r.commercial_id) ?? "?",
        month,
        reviews: r.reviews_count,
        clients: r.clients_count,
        note: r.note,
        status: r.status,
        submitted_at: r.submitted_at,
        checked_at: r.checked_at,
        reviews_ok: r.reviews_ok,
        clients_ok: r.clients_ok,
        reject_reason: r.reject_reason,
        proof_urls: signed.map((s) => s.signedUrl).filter((u): u is string => !!u),
        counted: {
          referees: refs.filter((x) => x.referrer_id === r.commercial_id && inMonth(x.created_at)).length,
          reviewsSent: mine.length,
          reviewsVerified: mine.filter((v) => v.status === "verified").length,
        },
      };
    }),
  );
}
