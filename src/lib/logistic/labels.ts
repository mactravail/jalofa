/**
 * Jalofa Logistic — libellés et types partagés par l'administration.
 *
 * Les valeurs (clés) sont celles de la base (`logistic_*`, migrations dans le
 * projet Flutter `D:\jalofa logistic\supabase\migrations`). Les règles
 * (transitions, commission de 6 %, frais de transaction compris) sont imposées par la base : ce fichier ne
 * sert qu'à l'affichage.
 */

export type DeliveryStatus =
  | "requested"
  | "awaiting_payment"
  | "pending"
  | "accepted"
  | "picked_up"
  | "delivered"
  | "declined"
  | "cancelled"
  | "expired";

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  // Depuis le 26/11/2026 le client paie APRÈS l'acceptation du livreur.
  requested: "Demande envoyée",
  awaiting_payment: "Accepté, paiement attendu",
  pending: "En attente du livreur",
  accepted: "Confirmé",
  picked_up: "Colis récupéré",
  delivered: "Livré",
  declined: "Refusé par le livreur",
  cancelled: "Annulé",
  expired: "Sans réponse du livreur",
};

/** Envois terminés sans livraison : le client doit être remboursé s'il a payé. */
export const REFUND_STATUSES: DeliveryStatus[] = ["declined", "cancelled", "expired"];

export function isRefundStatus(status: DeliveryStatus): boolean {
  return REFUND_STATUSES.includes(status);
}

export const DELIVERY_STATUSES = Object.keys(
  DELIVERY_STATUS_LABELS,
) as DeliveryStatus[];

/** Envois en cours : ni livrés, ni refusés, ni annulés. */
export const ACTIVE_STATUSES: DeliveryStatus[] = [
  "requested",
  "awaiting_payment",
  "pending",
  "accepted",
  "picked_up",
];

export type PaymentStatus = "awaiting" | "held" | "released" | "refunded";

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  awaiting: "Paiement non confirmé",
  held: "Bloqué chez Jalofa",
  released: "Versé au livreur",
  refunded: "Remboursé",
};

export type PaymentMethod = "wave" | "orange_money" | "card";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  wave: "Wave",
  orange_money: "Orange Money",
  card: "Carte bancaire",
};

export type PayoutMethod = "wave" | "orange_money" | "bank_transfer" | "stripe" | "other";

export const PAYOUT_METHOD_LABELS: Record<PayoutMethod, string> = {
  wave: "Wave",
  orange_money: "Orange Money",
  bank_transfer: "Virement bancaire",
  stripe: "Stripe",
  other: "Autre",
};

/**
 * Monnaie d'un envoi ou d'un versement : FCFA (Bictorys) ou euros (Stripe,
 * raktaks Europe / International). Les euros sont stockés en centimes dans les
 * colonnes `*_fcfa`.
 */
export type Currency = "XOF" | "EUR";

/** Moyens de versement permis par la base pour chaque monnaie (20261124000004). */
export const PAYOUT_METHODS_BY_CURRENCY: Record<Currency, PayoutMethod[]> = {
  XOF: ["wave", "orange_money", "bank_transfer", "other"],
  EUR: ["bank_transfer", "stripe", "other"],
};

/** « 4 700 FCFA » ou « 47,00 € » (centimes). */
export function formatMoney(amount: number | null | undefined, currency: Currency | string | null | undefined): string {
  const value = typeof amount === "number" ? amount : 0;
  if (currency === "EUR") {
    return `${(value / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  }
  return `${value.toLocaleString("fr-FR")} FCFA`;
}

/** IBAN par groupes de 4 : « FR76 3000 6000 0112 3456 7890 189 ». */
export function formatIban(iban: string): string {
  return iban.replace(/\s+/g, "").toUpperCase().replace(/(.{4})(?=.)/g, "$1 ");
}

/** Somme par monnaie, affichée « 4 700 FCFA + 47,00 € » (FCFA seul si rien). */
export function formatTotals(items: { amount: number; currency: Currency | string | null | undefined }[]): string {
  const xof = items.filter((i) => i.currency !== "EUR").reduce((s, i) => s + i.amount, 0);
  const eur = items.filter((i) => i.currency === "EUR").reduce((s, i) => s + i.amount, 0);
  const parts = [];
  if (xof > 0 || eur === 0) parts.push(formatMoney(xof, "XOF"));
  if (eur > 0) parts.push(formatMoney(eur, "EUR"));
  return parts.join(" + ");
}

export type CourierStatus = "pending" | "approved" | "suspended" | "rejected";

export const COURIER_STATUS_LABELS: Record<CourierStatus, string> = {
  pending: "À valider",
  approved: "Validé",
  suspended: "Suspendu",
  rejected: "Refusé",
};

export type Vehicle = "moto" | "voiture" | "velo" | "avion" | "autre";

export const VEHICLE_LABELS: Record<Vehicle, string> = {
  moto: "Moto",
  voiture: "Voiture",
  velo: "Vélo",
  avion: "Avion · voyageur",
  autre: "Autre",
};

export type SenderKind = "individual" | "business";

export const SENDER_KIND_LABELS: Record<SenderKind, string> = {
  individual: "Particulier",
  business: "Entreprise",
};

/** Badges donnés à la main par l'admin aux meilleurs clients (reconnaissance seulement). */
export const SENDER_BADGES = ["bronze", "silver", "gold"] as const;
export const SENDER_BADGE_LABELS: Record<(typeof SENDER_BADGES)[number], string> = {
  bronze: "Bronze",
  silver: "Argent",
  gold: "Or",
};

export type IncidentKind =
  | "damaged"
  | "lost"
  | "late"
  | "no_show"
  | "payment"
  | "behaviour"
  | "other"
  | "courier_cancelled"
  | "no_local_courier";

export const INCIDENT_KIND_LABELS: Record<IncidentKind, string> = {
  damaged: "Colis abîmé",
  lost: "Colis perdu",
  late: "Retard",
  no_show: "Personne au rendez-vous",
  payment: "Problème de paiement",
  behaviour: "Comportement",
  other: "Autre",
  courier_cancelled: "Annulé par le livreur",
  no_local_courier: "Plus de livreur local (2e étape)",
};

/** Types qu'un admin peut ouvrir lui-même (les deux derniers sont créés par l'app / la base). */
export const ADMIN_INCIDENT_KINDS = (Object.keys(INCIDENT_KIND_LABELS) as IncidentKind[]).filter(
  (k) => k !== "courier_cancelled" && k !== "no_local_courier",
);

/**
 * Délai de versement par défaut (décision du propriétaire, 22/11/2026). La
 * vraie valeur est réglée dans l'admin (Réglages → Versement des livreurs,
 * `logistic_settings.payout_delay_days`) : lire `getPayoutDelayDays()`.
 */
export const PAYOUT_DELAY_DAYS = 3;

/** Décalage (ms) de l'heure de Rome par rapport à UTC à cet instant. */
function romeOffsetMs(at: number): number {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Rome",
    hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(at));
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second")) - Math.floor(at / 1000) * 1000;
}

/**
 * Euros (Stripe Connect, migration 20261127000001 du projet Logistic) : le
 * lundi qui suit la livraison, 00:00 heure de Rome — même calcul que
 * `logistic_payable_at` dans la base.
 */
export function nextMondayRome(deliveredAt: string | Date): Date {
  const t = new Date(deliveredAt).getTime();
  const local = new Date(t + romeOffsetMs(t));          // heure de Rome lue en UTC
  const isoDay = local.getUTCDay() === 0 ? 7 : local.getUTCDay();
  const mondayUtc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + 8 - isoDay);
  return new Date(mondayUtc - romeOffsetMs(mondayUtc));
}

/**
 * Versable sans versement anticipé : FCFA = livré depuis au moins `delayDays`
 * jours ; euros = le lundi qui suit la livraison est passé.
 */
export function payoutReady(
  deliveredAt: string | null,
  delayDays: number = PAYOUT_DELAY_DAYS,
  now = Date.now(),
  currency?: Currency | null,
): boolean {
  if (!deliveredAt) return false;
  if (currency === "EUR") return nextMondayRome(deliveredAt).getTime() <= now;
  return now - new Date(deliveredAt).getTime() >= delayDays * 24 * 3600 * 1000;
}

/** « 1 jour », « 3 jours ». */
export function daysLabel(n: number): string {
  return `${n} jour${n > 1 ? "s" : ""}`;
}

export const DELETION_REASON_LABELS: Record<string, string> = {
  noLongerSending: "N’envoie plus de colis",
  tooExpensive: "Prix trop élevés",
  notEnoughCouriers: "Pas assez de livreurs",
  badDelivery: "Problème avec une livraison",
  notEnoughJobs: "Pas assez de courses",
  lowEarnings: "Gains insuffisants",
  noLongerAvailable: "Plus le temps / plus de transport",
  badCustomer: "Problème avec un client",
  hardToUse: "Application difficile",
  otherAccount: "Utilise un autre compte",
  privacy: "Données personnelles",
  other: "Autre raison",
};
