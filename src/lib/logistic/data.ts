import "server-only";

import { cache } from "react";
import {
  createClient as createSupabaseClient,
  type SupabaseClient,
} from "@supabase/supabase-js";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { buildRevenueSeries, type RevenueSeries } from "@/lib/revenue-series";
import { isRefundStatus, PAYOUT_DELAY_DAYS, payoutReady } from "@/lib/logistic/labels";
import type {
  CourierStatus,
  DeliveryStatus,
  IncidentKind,
  PaymentMethod,
  PaymentStatus,
  PayoutMethod,
  Currency,
  SenderKind,
  Vehicle,
} from "@/lib/logistic/labels";

/**
 * Lectures de l'administration Jalofa Logistic (tables `logistic_*`).
 *
 * Même règle que `src/lib/admin-data.ts` : on vérifie d'abord, par la session,
 * que l'appelant est `admin`, puis seulement on lit avec la clé de service.
 * Sinon toutes les lectures renvoient du vide. Les tables `logistic_*` ne sont
 * pas dans `database.types.ts` : le client est volontairement non typé et les
 * lignes sont typées ici.
 */
const db = cache(async (): Promise<SupabaseClient | null> => {
  if (!isSupabaseConfigured()) return null;
  const rls = await createClient();
  const {
    data: { user },
  } = await rls.auth.getUser();
  if (!user) return null;
  const { data } = await rls
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if ((data as { role?: string } | null)?.role !== "admin") return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
});

// ------------------------------------------------------------------- types
export type Place = {
  id: string;
  name: string;
  is_city_wide: boolean;
  city: { name: string; country: string } | null;
};

/** « Médina · Dakar » ou « Paris · France ». */
export function placeLabel(p: Place | null | undefined): string {
  if (!p) return "—";
  if (p.is_city_wide) return `${p.city?.name ?? p.name} · ${p.city?.country ?? ""}`;
  return `${p.name} · ${p.city?.name ?? ""}`;
}

/** « Médina », « Paris ». */
export function placeShort(p: Place | null | undefined): string {
  if (!p) return "—";
  return p.is_city_wide ? (p.city?.name ?? p.name) : p.name;
}

export type DeliveryRow = {
  id: string;
  status: DeliveryStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  created_at: string;
  weight_kg: number;
  price_per_kg: number;
  price_fcfa: number;
  commission_fcfa: number;
  courier_amount_fcfa: number;
  /** XOF ou EUR (montants en centimes). */
  currency?: Currency | null;
  customer_name: string;
  customer_phone: string;
  pickup_address: string;
  dropoff_address: string;
  item_description: string | null;
  trip_id: string | null;
  payout_id: string | null;
  bictorys_charge_id: string | null;
  bictorys_transaction_id: string | null;
  paid_at: string | null;
  accepted_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  declined_at: string | null;
  cancelled_at: string | null;
  cancelled_by: "sender" | "courier" | "system" | null;
  cancel_reason: string | null;
  refunded_at: string | null;
  refund_reference: string | null;
  /** Envoi en deux étapes : groupe, étape (1 = voyageur, 2 = livreur local). */
  group_id: string | null;
  leg: 1 | 2 | null;
  /** Étape payée avec une autre (même paiement Bictorys). */
  paid_with: string | null;
  released_at: string | null;
  /** Versement suspendu par l'admin (migration 20261127000001). */
  payout_hold?: boolean;
  payout_hold_reason?: string | null;
  /** Transfert Stripe Connect vers le GP (euros), une fois versé. */
  stripe_transfer_id?: string | null;
  sender_id: string;
  courier_id: string;
  sender: { display_name: string; phone: string; kind: SenderKind } | null;
  courier: { full_name: string; phone: string; vehicle: Vehicle } | null;
  pickup_zone: Place | null;
  dropoff_zone: Place | null;
};

const PLACE = "id, name, is_city_wide, city:logistic_cities(name, country)";
const DELIVERY_SELECT = `*,
  sender:logistic_senders(display_name, phone, kind),
  courier:logistic_couriers(full_name, phone, vehicle),
  pickup_zone:logistic_zones!pickup_zone_id(${PLACE}),
  dropoff_zone:logistic_zones!dropoff_zone_id(${PLACE})`;

export type CourierRow = {
  id: string;
  full_name: string;
  phone: string;
  vehicle: Vehicle;
  status: CourierStatus;
  is_available: boolean;
  price_per_kg: number | null;
  id_card_front_path: string | null;
  id_card_back_path: string | null;
  /** Selfie avec la pièce d'identité (20261201000004). */
  id_card_selfie_path?: string | null;
  payout_method: "wave" | "orange_money" | null;
  payout_number: string | null;
  /** Compte bancaire pour les euros (20261124000005), IBAN sans espaces. */
  payout_iban_holder?: string | null;
  payout_iban?: string | null;
  status_note: string | null;
  approved_at: string | null;
  created_at: string;
  /** Carte d'identité + formulaire signé reçus par e-mail (noté par l'admin).
   *  La base refuse de valider un livreur tant que cette date est vide. */
  documents_received_at: string | null;
  /** Certifié par Jalofa (20261124000006) : badge visible des clients. */
  certified_at?: string | null;
  /** GP validé pour porter des colis entre deux pays (20261217000001) :
   *  sans cela, ni voyage ni annonce entre deux pays. */
  international_gp?: boolean;
  /** Zone de paiement (20261124000002) : Afrique = FCFA, Europe / International = euros. */
  payment_zone?: "africa" | "europe" | "international" | null;
  /** Compte Stripe Connect (20261127000001) : Stripe lui verse les euros le lundi. */
  stripe_account_id?: string | null;
  stripe_details_submitted?: boolean;
  stripe_payouts_enabled?: boolean;
};

export type SenderBadge = "bronze" | "silver" | "gold";

export type SenderRow = {
  id: string;
  display_name: string;
  kind: SenderKind;
  phone: string;
  pickup_address: string | null;
  is_suspended: boolean;
  suspension_note: string | null;
  created_at: string;
  pickup_zone: Place | null;
  /** Badge donné par l'admin aux meilleurs clients (20261124000006). */
  badge?: SenderBadge | null;
  badge_at?: string | null;
  /** Pièce d'identité demandée pour envoyer (migration 20261212000003). */
  id_card_front_path?: string | null;
  id_card_back_path?: string | null;
  id_card_selfie_path?: string | null;
  id_submitted_at?: string | null;
  id_verified_at?: string | null;
  id_rejected_reason?: string | null;
  phone_confirmed_at?: string | null;
};

export type SenderIdState = "none" | "to_check" | "verified" | "rejected";

/** Où en est la pièce d'identité d'un client. */
export function senderIdState(s: SenderRow): SenderIdState {
  if (s.id_rejected_reason) return "rejected";
  if (!s.id_card_front_path && !s.id_card_selfie_path) return "none";
  return s.id_verified_at ? "verified" : "to_check";
}

/** Photos de la pièce des clients (URL signées, 10 minutes). */
export async function signSenderIdPhotos(
  senders: SenderRow[],
): Promise<Map<string, { front: string | null; back: string | null; selfie: string | null }>> {
  const out = new Map<string, { front: string | null; back: string | null; selfie: string | null }>();
  const c = await db();
  if (!c || senders.length === 0) return out;
  const sign = async (path: string | null | undefined) => {
    if (!path) return null;
    const { data: s } = await c.storage.from("logistic-id-cards").createSignedUrl(path, 600);
    return s?.signedUrl ?? null;
  };
  await Promise.all(
    senders.map(async (s) => {
      const [front, back, selfie] = await Promise.all([
        sign(s.id_card_front_path),
        sign(s.id_card_back_path),
        sign(s.id_card_selfie_path),
      ]);
      out.set(s.id, { front, back, selfie });
    }),
  );
  return out;
}

export type IncidentRow = {
  id: string;
  delivery_id: string;
  kind: IncidentKind;
  description: string;
  status: "open" | "resolved";
  resolution: string | null;
  created_at: string;
  resolved_at: string | null;
  reporter: { full_name: string | null } | null;
};

export type PayoutRow = {
  id: string;
  courier_id: string;
  /** FCFA, ou centimes d'euro si currency = EUR. */
  amount_fcfa: number;
  currency?: Currency;
  method: PayoutMethod;
  reference: string | null;
  note: string | null;
  /** Frais du transfert Wave Business / Orange Money, payés par Jalofa. */
  fee_fcfa?: number;
  created_at: string;
  courier: { full_name: string } | null;
};

export type ZoneRow = {
  id: string;
  name: string;
  is_city_wide: boolean;
  is_active: boolean;
  sort_order: number;
};

export type CityRow = {
  id: string;
  name: string;
  country: string;
  is_active: boolean;
  sort_order: number;
  zones: ZoneRow[];
};

export type DeliveryEventRow = {
  id: number;
  kind: "status" | "payment";
  from_value: string | null;
  to_value: string;
  created_at: string;
  actor_id: string | null;
};

// ------------------------------------------------------------------ lectures
async function rows<T>(
  query: PromiseLike<{ data: unknown; error: { message: string } | null }>,
): Promise<T[]> {
  const { data, error } = await query;
  if (error) {
    console.error("[logistic]", error.message);
    return [];
  }
  return (data as T[]) ?? [];
}

export async function listDeliveries(opts: {
  status?: DeliveryStatus;
  courierId?: string;
  senderId?: string;
  limit?: number;
} = {}): Promise<DeliveryRow[]> {
  const c = await db();
  if (!c) return [];
  let q = c
    .from("logistic_deliveries")
    .select(DELIVERY_SELECT)
    .order("created_at", { ascending: false })
    .limit(opts.limit ?? 500);
  if (opts.status) q = q.eq("status", opts.status);
  if (opts.courierId) q = q.eq("courier_id", opts.courierId);
  if (opts.senderId) q = q.eq("sender_id", opts.senderId);
  return rows<DeliveryRow>(q);
}

export async function getDelivery(id: string) {
  const c = await db();
  if (!c) return null;
  const { data } = await c
    .from("logistic_deliveries")
    .select(DELIVERY_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const [events, incidents] = await Promise.all([
    rows<DeliveryEventRow>(
      c
        .from("logistic_delivery_events")
        .select("id, kind, from_value, to_value, created_at, actor_id")
        .eq("delivery_id", id)
        .order("created_at"),
    ),
    rows<IncidentRow>(
      c
        .from("logistic_incidents")
        .select("*, reporter:profiles!reported_by(full_name)")
        .eq("delivery_id", id)
        .order("created_at", { ascending: false }),
    ),
  ]);
  // Nom des auteurs du journal (expéditeur, livreur, admin…).
  const actorIds = [...new Set(events.map((e) => e.actor_id).filter(Boolean))] as string[];
  const actors = actorIds.length
    ? await rows<{ id: string; full_name: string | null; role: string }>(
        c.from("profiles").select("id, full_name, role").in("id", actorIds),
      )
    : [];
  const delivery = data as DeliveryRow;
  const actorName = (actorId: string | null) => {
    if (!actorId) return "Système";
    if (actorId === delivery.sender_id) return "Expéditeur";
    if (actorId === delivery.courier_id) return "Livreur";
    const a = actors.find((x) => x.id === actorId);
    return a?.role === "admin" ? `Admin · ${a.full_name ?? ""}`.trim() : (a?.full_name ?? "—");
  };
  // Envoi en deux étapes : les autres étapes du groupe.
  const legs = delivery.group_id
    ? await rows<DeliveryRow>(
        c
          .from("logistic_deliveries")
          .select(DELIVERY_SELECT)
          .eq("group_id", delivery.group_id)
          .neq("id", delivery.id)
          .order("created_at"),
      )
    : [];
  return {
    delivery,
    legs,
    events: events.map((e) => ({ ...e, actor: actorName(e.actor_id) })),
    incidents,
  };
}

export async function listCouriers(): Promise<CourierRow[]> {
  const c = await db();
  if (!c) return [];
  return rows<CourierRow>(
    c.from("logistic_couriers").select("*").order("created_at", { ascending: false }),
  );
}

export async function getCourier(id: string) {
  const c = await db();
  if (!c) return null;
  const { data } = await c.from("logistic_couriers").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const courier = data as CourierRow;
  const [pickup, dropoff, trips, deliveries, payouts, email] = await Promise.all([
    rows<{ zone: Place }>(
      c.from("logistic_courier_pickup_zones").select(`zone:logistic_zones(${PLACE})`).eq("courier_id", id),
    ),
    rows<{ zone: Place }>(
      c.from("logistic_courier_dropoff_zones").select(`zone:logistic_zones(${PLACE})`).eq("courier_id", id),
    ),
    rows<{
      id: string;
      departure: string;
      capacity_kg: number;
      price_per_kg: number;
      is_active: boolean;
      from_zone: Place;
      to_zone: Place;
    }>(
      c
        .from("logistic_trips")
        .select(
          `id, departure, capacity_kg, price_per_kg, is_active,
           from_zone:logistic_zones!from_zone_id(${PLACE}),
           to_zone:logistic_zones!to_zone_id(${PLACE})`,
        )
        .eq("courier_id", id)
        .order("departure", { ascending: false }),
    ),
    listDeliveries({ courierId: id, limit: 100 }),
    rows<PayoutRow>(
      c.from("logistic_payouts").select("*").eq("courier_id", id).order("created_at", { ascending: false }),
    ),
    c.auth.admin.getUserById(id).then((r) => r.data.user?.email ?? null),
  ]);

  // Photos de la carte d'identité : URL signées, valables 10 minutes.
  const sign = async (path: string | null) => {
    if (!path) return null;
    const { data: s } = await c.storage.from("logistic-id-cards").createSignedUrl(path, 600);
    return s?.signedUrl ?? null;
  };
  const [idFront, idBack, idSelfie] = await Promise.all([
    sign(courier.id_card_front_path),
    sign(courier.id_card_back_path),
    sign(courier.id_card_selfie_path ?? null),
  ]);

  return {
    courier,
    email,
    pickupZones: pickup.map((p) => p.zone).filter(Boolean),
    dropoffZones: dropoff.map((p) => p.zone).filter(Boolean),
    trips,
    deliveries,
    payouts,
    idFront,
    idBack,
    idSelfie,
  };
}

export async function listSenders(): Promise<SenderRow[]> {
  const c = await db();
  if (!c) return [];
  return rows<SenderRow>(
    c
      .from("logistic_senders")
      .select(`*, pickup_zone:logistic_zones!pickup_zone_id(${PLACE})`)
      .order("created_at", { ascending: false }),
  );
}

export async function listCities(): Promise<CityRow[]> {
  const c = await db();
  if (!c) return [];
  const cities = await rows<CityRow>(
    c
      .from("logistic_cities")
      .select("id, name, country, is_active, sort_order, zones:logistic_zones(id, name, is_city_wide, is_active, sort_order)")
      .order("sort_order"),
  );
  for (const city of cities) {
    city.zones.sort((a, b) =>
      a.is_city_wide === b.is_city_wide ? a.sort_order - b.sort_order : a.is_city_wide ? -1 : 1,
    );
  }
  return cities;
}

export async function listIncidents(): Promise<(IncidentRow & {
  delivery: Pick<DeliveryRow, "id" | "status" | "price_fcfa"> & {
    pickup_zone: Place | null;
    dropoff_zone: Place | null;
  } | null;
})[]> {
  const c = await db();
  if (!c) return [];
  return rows(
    c
      .from("logistic_incidents")
      .select(
        `*, reporter:profiles!reported_by(full_name),
         delivery:logistic_deliveries(id, status, price_fcfa,
           pickup_zone:logistic_zones!pickup_zone_id(${PLACE}),
           dropoff_zone:logistic_zones!dropoff_zone_id(${PLACE}))`,
      )
      .order("created_at", { ascending: false })
      .limit(300),
  );
}

export async function listPayouts(): Promise<PayoutRow[]> {
  const c = await db();
  if (!c) return [];
  return rows<PayoutRow>(
    c
      .from("logistic_payouts")
      .select("*, courier:logistic_couriers(full_name)")
      .order("created_at", { ascending: false })
      .limit(200),
  );
}

/**
 * Ce que Jalofa doit à chaque livreur, par monnaie : envois livrés, argent
 * encore bloqué. Un livreur payé en FCFA et en euros a deux lignes.
 */
export type PayoutDue = {
  courier: CourierRow;
  currency: Currency;
  /** FCFA, ou centimes d'euro. */
  amount: number;
  count: number;
  oldest: string;
  /**
   * Envois de ce groupe qui ont un incident ouvert (colis abîmé, perdu…) :
   * « Marquer comme versé » les verserait aussi. L'admin les bloque d'abord.
   */
  disputed?: string[];
};

/**
 * Délai de versement réglé dans l'admin (Réglages → Versement des livreurs,
 * migration 20261126000004_payout_delay_setting.sql du projet Logistic).
 */
export const getPayoutDelayDays = cache(async (): Promise<number> => {
  const c = await db();
  if (!c) return PAYOUT_DELAY_DAYS;
  const { data } = await c.from("logistic_settings").select("payout_delay_days").eq("id", true).maybeSingle();
  const n = Number((data as { payout_delay_days?: number } | null)?.payout_delay_days);
  return Number.isInteger(n) && n >= 1 ? n : PAYOUT_DELAY_DAYS;
});

/**
 * Parts à rendre au client à la main : une étape d'un envoi en deux étapes est
 * tombée alors que l'autre continue (Bictorys ne documente pas le
 * remboursement partiel). Calculé par la base (logistic_partial_refunds_due).
 */
export type PartialRefund = {
  delivery_id: string;
  /** À rendre au client : prix de l'étape + ses frais de service (2 %). */
  price_fcfa: number;
  status: DeliveryStatus;
  payment_method: PaymentMethod;
  since: string | null;
  sender_name: string;
  sender_phone: string;
};

export async function listPartialRefunds(): Promise<PartialRefund[]> {
  const c = await db();
  if (!c) return [];
  const { data, error } = await c.rpc("logistic_partial_refunds_due");
  if (error || !Array.isArray(data)) return [];
  const list = data as { delivery_id: string; sender_id: string; price_fcfa: number; status: DeliveryStatus; payment_method: PaymentMethod; since: string | null }[];
  const senderIds = [...new Set(list.map((r) => r.sender_id))];
  // Frais de service de chaque étape (colonne ajoutée par 20261123000001 ;
  // absente avant : on rend alors le prix seul).
  const totals = list.length
    ? await rows<{ id: string; client_total_fcfa: number }>(
        c.from("logistic_deliveries").select("id, client_total_fcfa").in("id", list.map((r) => r.delivery_id)),
      )
    : [];
  const senders = senderIds.length
    ? await rows<{ id: string; display_name: string; phone: string }>(
        c.from("logistic_senders").select("id, display_name, phone").in("id", senderIds),
      )
    : [];
  return list.map((r) => {
    const s = senders.find((x) => x.id === r.sender_id);
    return {
      delivery_id: r.delivery_id,
      price_fcfa: totals.find((t) => t.id === r.delivery_id)?.client_total_fcfa ?? r.price_fcfa,
      status: r.status,
      payment_method: r.payment_method,
      since: r.since,
      sender_name: s?.display_name ?? "Compte supprimé",
      sender_phone: s?.phone ?? "",
    };
  });
}

export async function listDeletionReasons() {
  const c = await db();
  if (!c) return [];
  return rows<{ role: "sender" | "courier"; reason: string; details: string | null; created_at: string }>(
    c
      .from("logistic_account_deletions")
      .select("role, reason, details, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
  );
}

// ------------------------------------------------------------- vue d'ensemble
export type LogisticOverview = {
  deliveries: { total: number; active: number; delivered: number; awaitingCourier: number };
  money: {
    /** Encaissé auprès des clients (hors remboursés). */
    collected: number;
    /** Commission Jalofa gagnée sur les envois livrés. */
    commission: number;
    /** Argent bloqué chez Jalofa (envois payés non encore versés). */
    held: number;
    /** Dû aux livreurs (livré, pas encore versé). */
    dueToCouriers: number;
    /** Refusés / annulés dont le client n'est pas encore remboursé. */
    toRefund: { amount: number; count: number };
  };
  couriers: { total: number; pending: number; approved: number; online: number; suspended: number };
  senders: number;
  openIncidents: number;
  series: RevenueSeries;
  recent: DeliveryRow[];
  pendingCouriers: CourierRow[];
};

export async function getLogisticOverview(): Promise<LogisticOverview> {
  const [deliveries, couriers, senders, incidents] = await Promise.all([
    listDeliveries({ limit: 2000 }),
    listCouriers(),
    listSenders(),
    listIncidents(),
  ]);

  const paid = deliveries.filter((d) => d.payment_status === "held" || d.payment_status === "released");
  const toRefund = deliveries.filter(
    (d) => isRefundStatus(d.status) && d.payment_status === "held",
  );
  const sum = (list: DeliveryRow[], f: (d: DeliveryRow) => number) =>
    list.reduce((s, d) => s + f(d), 0);

  return {
    deliveries: {
      // Payés seulement : `requested` et `awaiting_payment` n'ont encore rien coûté au client.
      total: deliveries.filter((d) => d.status !== "awaiting_payment" && d.status !== "requested").length,
      active: deliveries.filter((d) => ["pending", "accepted", "picked_up"].includes(d.status)).length,
      delivered: deliveries.filter((d) => d.status === "delivered").length,
      awaitingCourier: deliveries.filter((d) => d.status === "pending" || d.status === "requested").length,
    },
    money: {
      collected: sum(paid, (d) => d.price_fcfa),
      commission: sum(
        deliveries.filter((d) => d.status === "delivered"),
        (d) => d.commission_fcfa,
      ),
      held: sum(
        deliveries.filter((d) => d.payment_status === "held"),
        (d) => d.price_fcfa,
      ),
      dueToCouriers: sum(
        deliveries.filter((d) => d.status === "delivered" && d.payment_status === "held"),
        (d) => d.courier_amount_fcfa,
      ),
      toRefund: { amount: sum(toRefund, (d) => d.price_fcfa), count: toRefund.length },
    },
    couriers: {
      total: couriers.length,
      pending: couriers.filter((c) => c.status === "pending").length,
      approved: couriers.filter((c) => c.status === "approved").length,
      online: couriers.filter((c) => c.is_available).length,
      suspended: couriers.filter((c) => c.status === "suspended").length,
    },
    senders: senders.length,
    openIncidents: incidents.filter((i) => i.status === "open").length,
    series: buildRevenueSeries(
      paid.map((d) => ({ date: d.paid_at ?? d.created_at, amount: d.price_fcfa })),
    ),
    recent: deliveries.slice(0, 6),
    pendingCouriers: couriers.filter((c) => c.status === "pending").slice(0, 5),
  };
}

/** Pastilles du menu : livreurs à valider, incidents ouverts, versements dus. */
export async function getLogisticBadges() {
  const c = await db();
  if (!c) return { couriers: 0, incidents: 0, payouts: 0 };
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const [couriers, incidents, due, delayDays] = await Promise.all([
    count(c.from("logistic_couriers").select("id", { count: "exact", head: true }).eq("status", "pending")),
    count(c.from("logistic_incidents").select("id", { count: "exact", head: true }).eq("status", "open")),
    rows<{ courier_id: string; delivered_at: string | null; currency: Currency | null }>(
      c
        .from("logistic_deliveries")
        .select("courier_id, delivered_at, currency")
        .eq("status", "delivered")
        .eq("payment_status", "held")
        .eq("payout_hold", false),
    ),
    getPayoutDelayDays(),
  ]);
  // Seulement ce qui peut être versé (FCFA : délai réglé ; euros : lundi passé).
  return {
    couriers,
    incidents,
    payouts: new Set(
      due.filter((d) => payoutReady(d.delivered_at, delayDays, Date.now(), d.currency)).map((d) => d.courier_id),
    ).size,
  };
}

/** Pour les autres lectures de l'admin Logistic (src/lib/logistic/control-data.ts). */
export { db as logisticAdminDb, rows as logisticRows };
