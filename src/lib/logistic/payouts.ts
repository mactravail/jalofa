import "server-only";

import {
  getPayoutDelayDays,
  listCouriers,
  logisticAdminDb as db,
  logisticRows as rows,
  type CourierRow,
  type PayoutDue,
} from "@/lib/logistic/data";
import { payoutReady, type Currency } from "@/lib/logistic/labels";

/**
 * Versements aux livreurs (page Versements de l'admin Logistic) : ce qui est à
 * verser à la main (FCFA, euros sans compte Stripe), les versements Stripe du
 * lundi (migration 20261127000001 du projet Logistic) et les envois bloqués.
 * Mêmes règles que la base (`logistic_payable_at`, `logistic_stripe_transfers_due`) ;
 * c'est toujours la base qui décide au moment de verser.
 */

/** Le GP peut recevoir ses euros par Stripe (compte prêt chez Stripe). */
export function stripeReady(c: Pick<CourierRow, "stripe_account_id" | "stripe_payouts_enabled"> | null | undefined) {
  return !!c?.stripe_account_id && c.stripe_payouts_enabled === true;
}

/** Un envoi livré dont l'argent est encore bloqué chez Jalofa. */
export type DueDelivery = {
  id: string;
  courier_id: string;
  courier_amount_fcfa: number;
  delivered_at: string;
  currency: Currency | null;
  payout_hold: boolean;
  payout_hold_reason: string | null;
  /** Un incident ouvert (non résolu) existe sur cet envoi. */
  disputed?: boolean;
};

/** Versements Stripe d'un GP : ses envois en euros, un par ligne (blocables). */
export type StripeDue = { courier: CourierRow; amount: number; deliveries: DueDelivery[] };

/**
 * Versements :
 *  - « Stripe · lundi » : euros des GP au compte Stripe prêt. `stripeDue` =
 *    versable (le lundi qui suit la livraison est passé), validé par l'admin ;
 *    `stripeNext` = pour le lundi suivant ;
 *  - « à verser » (à la main) = FCFA livré depuis au moins le délai réglé, et
 *    euros des GP sans compte Stripe le lundi passé ; « bientôt » = le reste ;
 *  - `held` = envois dont l'admin a suspendu le versement.
 */
export async function listPayoutsSplit(): Promise<{
  ready: PayoutDue[];
  soon: PayoutDue[];
  delayDays: number;
  stripeDue: StripeDue[];
  stripeNext: StripeDue[];
  held: (DueDelivery & { courier: CourierRow | null })[];
}> {
  const [all, delayDays] = await Promise.all([listPayoutsDueRows(), getPayoutDelayDays()]);
  const courierOf = (id: string) => all.couriers.find((c) => c.id === id) ?? null;
  const viaStripe = (d: DueDelivery) => d.currency === "EUR" && stripeReady(courierOf(d.courier_id));
  const isReady = (d: DueDelivery) => payoutReady(d.delivered_at, delayDays, Date.now(), d.currency);
  const free = all.rows.filter((d) => !d.payout_hold);
  const manual = free.filter((d) => !viaStripe(d));
  const stripe = free.filter(viaStripe);
  return {
    ready: groupByCourier(manual.filter(isReady), all.couriers),
    soon: groupByCourier(manual.filter((d) => !isReady(d)), all.couriers),
    delayDays,
    stripeDue: groupStripe(stripe.filter(isReady), all.couriers),
    stripeNext: groupStripe(stripe.filter((d) => !isReady(d)), all.couriers),
    held: all.rows.filter((d) => d.payout_hold).map((d) => ({ ...d, courier: courierOf(d.courier_id) })),
  };
}

function groupStripe(list: DueDelivery[], couriers: CourierRow[]): StripeDue[] {
  const by = new Map<string, StripeDue>();
  for (const d of list) {
    const courier = couriers.find((c) => c.id === d.courier_id);
    if (!courier) continue;
    const cur = by.get(d.courier_id) ?? { courier, amount: 0, deliveries: [] };
    cur.amount += d.courier_amount_fcfa;
    cur.deliveries.push(d);
    by.set(d.courier_id, cur);
  }
  for (const s of by.values()) s.deliveries.sort((a, b) => a.delivered_at.localeCompare(b.delivered_at));
  return [...by.values()].sort((a, b) => a.courier.full_name.localeCompare(b.courier.full_name));
}

type DueRow = DueDelivery;

async function listPayoutsDueRows(): Promise<{ rows: DueRow[]; couriers: CourierRow[] }> {
  const c = await db();
  if (!c) return { rows: [], couriers: [] };
  const [due, couriers, open] = await Promise.all([
    rows<DueRow>(
      c
        .from("logistic_deliveries")
        .select("id, courier_id, courier_amount_fcfa, delivered_at, currency, payout_hold, payout_hold_reason")
        .eq("status", "delivered")
        .eq("payment_status", "held"),
    ),
    listCouriers(),
    rows<{ delivery_id: string | null }>(
      c.from("logistic_incidents").select("delivery_id").eq("status", "open"),
    ),
  ]);
  const disputed = new Set(open.map((i) => i.delivery_id).filter(Boolean));
  return { rows: due.map((d) => ({ ...d, disputed: disputed.has(d.id) })), couriers };
}

function groupByCourier(due: DueRow[], couriers: CourierRow[]): PayoutDue[] {
  const byCourier = new Map<string, PayoutDue>();
  for (const d of due) {
    const courier = couriers.find((x) => x.id === d.courier_id);
    if (!courier) continue;
    const currency: Currency = d.currency === "EUR" ? "EUR" : "XOF";
    const key = `${d.courier_id}:${currency}`;
    const cur = byCourier.get(key) ?? { courier, currency, amount: 0, count: 0, oldest: d.delivered_at };
    cur.amount += d.courier_amount_fcfa;
    cur.count += 1;
    if (d.disputed) cur.disputed = [...(cur.disputed ?? []), d.id];
    if (d.delivered_at < cur.oldest) cur.oldest = d.delivered_at;
    byCourier.set(key, cur);
  }
  return [...byCourier.values()].sort((a, b) => a.oldest.localeCompare(b.oldest));
}

/** Parmi ces envois, ceux qui ont un incident ouvert (à bloquer avant de verser). */
export async function openIncidentDeliveryIds(ids: string[]): Promise<string[]> {
  const c = await db();
  if (!c || ids.length === 0) return [];
  const open = await rows<{ delivery_id: string }>(
    c.from("logistic_incidents").select("delivery_id").eq("status", "open").in("delivery_id", ids),
  );
  return [...new Set(open.map((i) => i.delivery_id))];
}

/** Ancienne liste unique (toutes les courses livrées non versées), par monnaie. */
export async function listPayoutsDue(): Promise<PayoutDue[]> {
  const all = await listPayoutsDueRows();
  return groupByCourier(all.rows, all.couriers);
}