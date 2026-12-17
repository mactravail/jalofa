"use server";

import { revalidatePath } from "next/cache";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import {
  formatMoney,
  type CourierStatus,
  type IncidentKind,
  type PayoutMethod,
} from "@/lib/logistic/labels";

/**
 * Actions de l'administration Jalofa Logistic.
 *
 * Elles appellent les fonctions `logistic_admin_*` avec la SESSION de
 * l'administrateur (pas la clé de service) : la base vérifie elle-même
 * `is_admin()` et inscrit l'admin comme auteur dans le journal. Une personne
 * non admin qui appellerait ces actions directement est refusée par la base.
 */

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

const ROOT = "/admin/logistic";

async function rpc(fn: string, args: Record<string, unknown>) {
  if (!isSupabaseConfigured()) {
    return { data: null, error: { message: "La base de données n'est pas connectée." } };
  }
  const supabase = await createClient();
  // Les fonctions logistic_* ne sont pas dans les types générés.
  const untyped = supabase as unknown as {
    rpc: (
      f: string,
      a: Record<string, unknown>,
    ) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };
  return untyped.rpc(fn, args);
}

function done(error: { message: string } | null, paths: string[], message?: string): ActionResult {
  if (error) return { ok: false, error: error.message };
  for (const p of paths) revalidatePath(p);
  revalidatePath(ROOT, "layout");
  return { ok: true, message };
}

export async function setCourierStatus(
  courierId: string,
  status: CourierStatus,
  note: string | null,
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_courier_status", {
    p_courier: courierId,
    p_status: status,
    p_note: note,
  });
  return done(error, [`${ROOT}/livreurs`, `${ROOT}/livreurs/${courierId}`]);
}

/**
 * Note (ou annule) la réception par e-mail de la carte d'identité et du
 * formulaire signé. La base refuse de valider un livreur sans cette date.
 */
export async function setCourierDocuments(
  courierId: string,
  received: boolean,
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_courier_documents", {
    p_courier: courierId,
    p_received: received,
  });
  return done(error, [`${ROOT}/livreurs`, `${ROOT}/livreurs/${courierId}`]);
}

/** Certifie un livreur validé (badge « Certifié Jalofa »), ou retire la certification. */
export async function setCourierCertified(
  courierId: string,
  certified: boolean,
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_courier_certified", {
    p_courier: courierId,
    p_certified: certified,
  });
  return done(error, [`${ROOT}/livreurs`, `${ROOT}/livreurs/${courierId}`]);
}

/**
 * GP international (20261217000001) : seul un GP validé publie des voyages et
 * répond aux annonces entre deux pays. Retirer = ses voyages entre deux pays
 * à venir sont retirés (ils reviennent s'il est de nouveau validé).
 */
export async function setCourierInternationalGp(
  courierId: string,
  on: boolean,
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_international_gp", {
    p_courier: courierId,
    p_on: on,
  });
  return done(error, [`${ROOT}/livreurs`, `${ROOT}/livreurs/${courierId}`]);
}

/** Badge d'un client : bronze, silver, gold, ou null pour le retirer. */
export async function setSenderBadge(
  senderId: string,
  badge: "bronze" | "silver" | "gold" | null,
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_sender_badge", {
    p_sender: senderId,
    p_badge: badge,
  });
  return done(error, [`${ROOT}/expediteurs`]);
}

/** Pièce d'identité d'un client : vérifiée, ou refusée avec un motif (montré au client). */
export async function reviewSenderId(
  senderId: string,
  ok: boolean,
  reason: string | null,
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_review_sender_id", {
    p_sender: senderId,
    p_ok: ok,
    p_reason: reason,
  });
  return done(error, [`${ROOT}/expediteurs`]);
}

export async function setSenderSuspension(
  senderId: string,
  suspended: boolean,
  note: string | null,
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_sender_suspension", {
    p_sender: senderId,
    p_suspended: suspended,
    p_note: note,
  });
  return done(error, [`${ROOT}/expediteurs`]);
}

export async function saveCity(input: {
  id: string | null;
  name: string;
  country: string;
  active: boolean;
}): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_save_city", {
    p_id: input.id,
    p_name: input.name,
    p_country: input.country,
    p_active: input.active,
  });
  return done(error, [`${ROOT}/zones`]);
}

export async function saveZone(input: {
  id: string | null;
  cityId: string;
  name: string;
  active: boolean;
}): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_save_zone", {
    p_id: input.id,
    p_city: input.cityId,
    p_name: input.name,
    p_active: input.active,
  });
  return done(error, [`${ROOT}/zones`]);
}

export async function recordPayout(input: {
  courierId: string;
  /** XOF (défaut) ou EUR : seuls les envois de cette monnaie passent en « reçu ». */
  currency?: "XOF" | "EUR";
  method: PayoutMethod;
  reference: string;
  note: string | null;
  /** Frais du transfert Wave Business / Orange Money, payés par Jalofa. */
  feeFcfa?: number;
  /** Versement anticipé : aussi les courses livrées depuis moins que le délai réglé. */
  early?: boolean;
}): Promise<ActionResult> {
  const { data, error } = await rpc("logistic_admin_record_payout", {
    p_courier: input.courierId,
    p_method: input.method,
    p_reference: input.reference,
    p_note: input.note,
    p_currency: input.currency ?? "XOF",
    p_early: input.early === true,
  });
  const row = Array.isArray(data)
    ? (data[0] as { payout_id: string; amount_fcfa: number; deliveries: number; currency?: string })
    : null;
  // Frais de transfert : comptés en FCFA dans la synthèse financière seulement.
  if (!error && row && input.currency !== "EUR" && input.feeFcfa && input.feeFcfa > 0) {
    const { error: e2 } = await rpc("logistic_admin_set_payout_fee", {
      p_payout: row.payout_id,
      p_fee: Math.round(input.feeFcfa),
    });
    if (e2) return { ok: false, error: `Versement enregistré, mais pas ses frais : ${e2.message}` };
  }
  return done(
    error,
    [`${ROOT}/versements`, `${ROOT}/finances`, `${ROOT}/livreurs/${input.courierId}`, `${ROOT}/envois`],
    row
      ? `${formatMoney(row.amount_fcfa, row.currency ?? input.currency ?? "XOF")} versés · ${row.deliveries} envoi${row.deliveries > 1 ? "s" : ""}`
      : undefined,
  );
}

/** Part d'un envoi en deux étapes rendue au client à la main. */
export async function markPartialRefund(input: {
  deliveryId: string;
  reference: string;
}): Promise<ActionResult> {
  if (!input.reference.trim()) return { ok: false, error: "La référence est obligatoire." };
  const { error } = await rpc("logistic_admin_mark_refunded", {
    p_delivery: input.deliveryId,
    p_reference: input.reference.trim(),
  });
  return done(error, [`${ROOT}/versements`, `${ROOT}/envois/${input.deliveryId}`, `${ROOT}/envois`]);
}

export async function openIncident(input: {
  deliveryId: string;
  kind: IncidentKind;
  description: string;
}): Promise<ActionResult> {
  if (!input.description.trim()) return { ok: false, error: "Décrivez l'incident." };
  const { error } = await rpc("logistic_admin_open_incident", {
    p_delivery: input.deliveryId,
    p_kind: input.kind,
    p_description: input.description,
  });
  return done(error, [`${ROOT}/incidents`, `${ROOT}/envois/${input.deliveryId}`]);
}

export async function resolveIncident(
  incidentId: string,
  resolution: string,
  deliveryId: string,
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_resolve_incident", {
    p_incident: incidentId,
    p_resolution: resolution,
  });
  return done(error, [`${ROOT}/incidents`, `${ROOT}/envois/${deliveryId}`]);
}

// ------------------------------------------------------------------ finances
// Bictorys sert uniquement à encaisser (PAYIN) ; il reverse le net sur le Wave
// pro de Jalofa. Ces actions servent au rapprochement : taux de frais estimés,
// frais réels d'un paiement, reversement reçu.

/** Taux utilisés pour ESTIMER les frais des prochains paiements. */
export async function setFeeRate(input: {
  method: "wave" | "orange_money" | "card";
  bictorysPercent: number;
  bictorysFixed: number;
  operatorPercent: number;
  operatorFixed: number;
}): Promise<ActionResult> {
  const bad = [input.bictorysPercent, input.bictorysFixed, input.operatorPercent, input.operatorFixed]
    .some((n) => !Number.isFinite(n) || n < 0);
  if (bad || input.bictorysPercent > 100 || input.operatorPercent > 100) {
    return { ok: false, error: "Taux invalides." };
  }
  const { error } = await rpc("logistic_admin_set_fee_rate", {
    p_method: input.method,
    p_bictorys_percent: input.bictorysPercent,
    p_bictorys_fixed: Math.round(input.bictorysFixed),
    p_operator_percent: input.operatorPercent,
    p_operator_fixed: Math.round(input.operatorFixed),
  });
  return done(error, [`${ROOT}/finances`]);
}

/** Frais réels d'un paiement, lus sur le relevé Bictorys (null = estimation). */
export async function setPayinFees(input: {
  payinId: string;
  bictorysFee: number | null;
  operatorFee: number | null;
}): Promise<ActionResult> {
  for (const n of [input.bictorysFee, input.operatorFee]) {
    if (n !== null && (!Number.isFinite(n) || n < 0)) return { ok: false, error: "Frais invalides." };
  }
  const { error } = await rpc("logistic_admin_set_payin_fees", {
    p_payin: input.payinId,
    p_bictorys_fee: input.bictorysFee === null ? null : Math.round(input.bictorysFee),
    p_operator_fee: input.operatorFee === null ? null : Math.round(input.operatorFee),
  });
  return done(error, [`${ROOT}/finances`]);
}

/** Reversement Bictorys reçu sur le Wave pro, rattaché aux paiements couverts. */
export async function recordSettlement(input: {
  amount: number;
  reference: string;
  receivedAt: string | null;
  payinIds: string[];
  note: string | null;
}): Promise<ActionResult> {
  if (!input.reference.trim()) return { ok: false, error: "La référence Wave est obligatoire." };
  if (!Number.isFinite(input.amount) || input.amount <= 0) return { ok: false, error: "Montant invalide." };
  if (input.payinIds.length === 0) return { ok: false, error: "Cochez les paiements couverts." };
  const { data, error } = await rpc("logistic_admin_record_settlement", {
    p_amount: Math.round(input.amount),
    p_reference: input.reference.trim(),
    p_received_at: input.receivedAt,
    p_payin_ids: input.payinIds,
    p_note: input.note,
  });
  const r = data as { expected_fcfa: number; gap_fcfa: number } | null;
  const fr = (n: number) => n.toLocaleString("fr-FR");
  return done(
    error,
    [`${ROOT}/finances`],
    r
      ? r.gap_fcfa === 0
        ? `Reversement enregistré · conforme (${fr(r.expected_fcfa)} FCFA attendus)`
        : `Reversement enregistré · écart ${r.gap_fcfa > 0 ? "+" : ""}${fr(r.gap_fcfa)} FCFA par rapport aux ${fr(r.expected_fcfa)} FCFA attendus`
      : undefined,
  );
}
