"use server";

import { revalidatePath } from "next/cache";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/logistic";
import { findUserByEmail, getCommercialForAdmin } from "@/lib/commercial/admin-data";
import { computeEarnings } from "@/lib/commercial/rules";
import { COMMERCIAL_KIND_LABELS, fcfa } from "@/lib/commercial/format";
import type { CommercialKind, PayoutMethod } from "@/lib/commercial/types";

/**
 * Actions de l'admin « Commerciaux ». Elles appellent les fonctions
 * logistic_admin_* avec la SESSION de l'admin : la base vérifie is_admin().
 */

const ROOT = "/admin/logistic/commerciaux";

async function rpc(fn: string, args: Record<string, unknown>) {
  if (!isSupabaseConfigured()) return { data: null, error: { message: "La base de données n'est pas connectée." } };
  const supabase = (await createClient()) as unknown as {
    rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };
  return supabase.rpc(fn, args);
}

function done(error: { message: string } | null, message?: string, extra: string[] = []): ActionResult {
  if (error) return { ok: false, error: error.message };
  revalidatePath(ROOT, "layout");
  for (const p of extra) revalidatePath(p);
  return { ok: true, message };
}

const KINDS: CommercialKind[] = ["field", "remote"];

/** Déclare commercial (terrain ou télétravail) le compte qui a cet e-mail. */
export async function addCommercial(email: string, name: string, kind: CommercialKind): Promise<ActionResult> {
  if (!KINDS.includes(kind)) return { ok: false, error: "Choisissez terrain ou télétravail." };
  const clean = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, error: "Adresse e-mail invalide." };
  const user = await findUserByEmail(clean);
  if (!user) return { ok: false, error: "Aucun compte avec cet e-mail. La personne doit d'abord créer son compte dans l'app." };
  const display = name.trim() || user.name?.trim() || clean.split("@")[0];
  const { data, error } = await rpc("logistic_admin_set_commercial", { p_user: user.id, p_name: display, p_active: true, p_kind: kind });
  return done(error, `${display} est commercial (${COMMERCIAL_KIND_LABELS[kind].toLowerCase()}). Son code : ${data as string}`);
}

/** Change le type d'un commercial (refusé par la base après un premier versement). */
export async function setCommercialKind(id: string, name: string, active: boolean, kind: CommercialKind): Promise<ActionResult> {
  if (!KINDS.includes(kind)) return { ok: false, error: "Type inconnu." };
  const { error } = await rpc("logistic_admin_set_commercial", { p_user: id, p_name: name, p_active: active, p_kind: kind });
  return done(error, `Commercial passé en ${COMMERCIAL_KIND_LABELS[kind].toLowerCase()}.`, [`${ROOT}/${id}`]);
}

export async function setCommercialActive(id: string, name: string, active: boolean): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_commercial", { p_user: id, p_name: name, p_active: active });
  return done(error, active ? "Commercial réactivé." : "Commercial désactivé : il n'a plus accès à son espace.", [`${ROOT}/${id}`]);
}

export async function checkCommercialReview(id: string, status: "verified" | "rejected", reason?: string): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_check_commercial_review", {
    p_review: id,
    p_status: status,
    p_reason: reason ?? null,
  });
  return done(error, status === "verified" ? "Avis vérifié : 100 F ajoutés." : "Avis refusé.");
}

/** Vérifie une déclaration (chiffres retenus) ou la refuse (motif montré au commercial). */
export async function checkCommercialReport(
  id: string,
  status: "verified" | "rejected",
  retained?: { reviews: number; clients: number },
  reason?: string,
): Promise<ActionResult> {
  if (status === "verified") {
    const ok = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 10000;
    if (!retained || !ok(retained.reviews) || !ok(retained.clients)) return { ok: false, error: "Indiquez les chiffres retenus." };
  }
  const { error } = await rpc("logistic_admin_check_commercial_report", {
    p_report: id,
    p_status: status,
    p_reviews_ok: status === "verified" ? retained!.reviews : null,
    p_clients_ok: status === "verified" ? retained!.clients : null,
    p_reason: status === "rejected" ? reason ?? null : null,
  });
  return done(error, status === "verified" ? "Déclaration vérifiée." : "Déclaration refusée : le commercial voit le motif.");
}

/**
 * Enregistre un versement. Le MONTANT est recalculé ici avec les règles
 * (rules.ts) : tous les gains validés, pas encore payés, jusqu'à la date d'arrêt.
 * `day` = « AAAA-MM-JJ » ; arrêt à la fin de ce jour (ou maintenant si c'est aujourd'hui).
 */
export async function recordCommercialPayout(
  commercialId: string,
  day: string,
  method: PayoutMethod,
  reference: string,
): Promise<ActionResult> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { ok: false, error: "Date invalide." };
  if (!["wave", "orange_money", "virement"].includes(method)) return { ok: false, error: "Moyen de paiement inconnu." };
  if (!reference.trim()) return { ok: false, error: "Indiquez la référence de la transaction." };

  const data = await getCommercialForAdmin(commercialId);
  if (!data) return { ok: false, error: "Commercial introuvable." };
  const endOfDay = Date.parse(`${day}T23:59:59.999Z`);
  const until = new Date(Math.min(endOfDay, data.now.getTime()));

  const amount = computeEarnings(data.source, data.now)
    .filter((e) => e.status === "validated" && e.validatedAt && Date.parse(e.validatedAt) <= until.getTime())
    .reduce((s, e) => s + e.amountFcfa, 0);
  if (amount <= 0) return { ok: false, error: "Rien à verser jusqu'à cette date." };

  const { error } = await rpc("logistic_admin_record_commercial_payout", {
    p_commercial: commercialId,
    p_settled_until: until.toISOString(),
    p_amount_fcfa: amount,
    p_method: method,
    p_reference: reference.trim(),
  });
  return done(error, `Versement de ${fcfa(amount)} enregistré.`, [`${ROOT}/${commercialId}`]);
}

export type RulesInput = Record<
  | "vendor_rate" | "vendor_months" | "vendor_bonus" | "vendor_activation_courses"
  | "courier_rate" | "courier_months" | "courier_bonus" | "courier_activation_courses"
  | "gp_rate" | "gp_months" | "gp_bonus" | "gp_activation_courses"
  | "client_rate" | "client_months" | "client_bonus"
  | "review_bonus" | "tier_threshold" | "tier_bonus",
  number
>;

/** Nouvelle version des règles d'un type : vaut pour les filleuls inscrits à partir de maintenant. */
export async function saveCommercialRules(kind: CommercialKind, values: RulesInput): Promise<ActionResult> {
  if (!KINDS.includes(kind)) return { ok: false, error: "Type inconnu." };
  for (const [k, v] of Object.entries(values)) {
    if (!Number.isFinite(v) || v < 0) return { ok: false, error: `Valeur invalide : ${k}` };
    if (k.endsWith("_activation_courses") && (!Number.isInteger(v) || v < 1 || v > 20))
      return { ok: false, error: "Courses pour la prime : de 1 à 20." };
  }
  const { error } = await rpc("logistic_admin_save_commercial_rules", { p: { ...values, kind } });
  return done(
    error,
    `Règles ${COMMERCIAL_KIND_LABELS[kind].toLowerCase()} enregistrées : elles valent pour les nouveaux filleuls.`,
    [`${ROOT}/regles`],
  );
}
