import type { CommercialKind, PayoutMethod, ReferralProfile } from "./types.ts";

const number = new Intl.NumberFormat("fr-FR");

export function fcfa(n: number): string {
  return `${number.format(n)} F`;
}

export function shortDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}

export function percent(n: number): string {
  return `${String(n).replace(".", ",")} %`;
}

export const PROFILE_LABELS: Record<ReferralProfile, string> = {
  vendor: "Vendeur",
  courier: "Livreur / Tiak-tiak",
  gp: "GP / Voyageur",
  client: "Client / Ami",
};

export const COMMERCIAL_KIND_LABELS: Record<CommercialKind, string> = {
  field: "Terrain",
  remote: "Télétravail",
};

export const PAYOUT_METHOD_LABELS: Record<PayoutMethod, string> = {
  wave: "Wave",
  orange_money: "Orange Money",
  virement: "Virement",
};

/** « 2026-12 » → « décembre » */
export function monthName(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
}
