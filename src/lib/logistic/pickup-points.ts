/**
 * Points de récupération de colis (propriétaire, 15/12/2026) : une maison, une
 * boutique, un lieu de travail… garde les colis et les remet à leurs destinataires,
 * contre une rémunération.
 *
 * TOUTES les règles chiffrées sont ici : la page /moov/point-de-recuperation et le
 * formulaire les lisent. Choix de Claude, à valider par le propriétaire. Quand une
 * règle change, changer aussi PICKUP_TERMS_VERSION : la version acceptée est
 * enregistrée avec chaque inscription.
 */
/**
 * Service caché (propriétaire, 15/12/2026 : « ne le mets pas encore sur le site »).
 * false : page introuvable, aucun lien (menus, /moov, aide, plan du site, admin),
 * inscriptions refusées. Avant de passer à true : valider les montants et appliquer
 * la migration 20261215000003_pickup_point_requests.sql.
 */
export const PICKUP_POINTS_OPEN: boolean = false;

export const PICKUP_TERMS_VERSION = "2026-12-15";

/** Gain par colis remis, selon sa taille (mêmes tailles que l'app). Euros en centimes. */
export const PICKUP_RATES = [
  { size: "small", fcfa: 150, eurCents: 50 },
  { size: "medium", fcfa: 200, eurCents: 60 },
  { size: "large", fcfa: 300, eurCents: 80 },
  { size: "xlarge", fcfa: 500, eurCents: 120 },
] as const;

/** Prime du mois : seul le plus haut palier atteint est versé (pas de cumul). */
export const PICKUP_BONUSES = [
  { parcels: 50, fcfa: 1500, eurCents: 500 },
  { parcels: 150, fcfa: 5000, eurCents: 1500 },
  { parcels: 300, fcfa: 12000, eurCents: 3500 },
] as const;

export const PICKUP_RULES = {
  /** Jours pendant lesquels un colis est gardé. */
  keepDays: 7,
  /** Jours d'ouverture par semaine, au moins. */
  minDaysPerWeek: 5,
  /** Jour du mois suivant, au plus tard, où les gains sont versés. */
  payByDay: 5,
  /** Délai pour signaler un colis perdu ou abîmé, en heures. */
  reportHours: 24,
  /** Préavis pour arrêter, en jours. */
  noticeDays: 7,
} as const;

/** Gain d'un mois pour `parcels` colis moyens remis, prime comprise. */
export function pickupMonth(parcels: number): { fcfa: number; eurCents: number } {
  const rate = PICKUP_RATES[1];
  const bonus = PICKUP_BONUSES.filter((b) => parcels >= b.parcels).at(-1);
  return {
    fcfa: parcels * rate.fcfa + (bonus?.fcfa ?? 0),
    eurCents: parcels * rate.eurCents + (bonus?.eurCents ?? 0),
  };
}

export const PICKUP_PLACES = ["home", "shop", "workplace", "other"] as const;
export const PICKUP_CAPACITIES = ["lt10", "10to30", "30to100", "gt100"] as const;
export const PICKUP_DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export type PickupPlace = (typeof PICKUP_PLACES)[number];
export type PickupCapacity = (typeof PICKUP_CAPACITIES)[number];
export type PickupDay = (typeof PICKUP_DAYS)[number];
