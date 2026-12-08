import "server-only";

import { logisticAdminDb as db } from "@/lib/logistic/data";

/**
 * Statistiques de l'app Jalofa Moov (migration 20261127000005_app_usage_metrics.sql
 * du projet Logistic) : mesure de l'app + chiffres Google Play importés.
 * Même garde que data.ts : rien n'est lu si l'appelant n'est pas admin.
 */

export type MetricsDay = {
  day: string;
  installs: number;
  uninstalls: number;
  active: number;
  sessions: number;
  seconds: number;
  deletions: number;
  play_installs: number | null;
  play_uninstalls: number | null;
  play_active: number | null;
};

export type AppMetrics = {
  days: number;
  series: MetricsDay[];
  installs: {
    total: number;
    period: number | null;
    uninstalls: number | null;
    installed: number;
    dormant: number;
    with_push: number;
  };
  active: { day: number; week: number; month: number; accounts_month: number };
  usage: {
    sessions: number | null;
    seconds: number | null;
    avg_session: number | null;
    avg_daily_per_active: number | null;
  };
  deletions: {
    total: number;
    period: number | null;
    reasons: { reason: string; role: "sender" | "courier"; n: number }[];
    recent: { role: "sender" | "courier"; reason: string; details: string | null; created_at: string }[];
  };
  play: {
    last_day: string | null;
    imported_at: string | null;
    installs: number | null;
    uninstalls: number | null;
    active_devices: number | null;
  };
};

export async function getAppMetrics(days: number): Promise<AppMetrics | null> {
  const c = await db();
  if (!c) return null;
  const { data, error } = await c.rpc("logistic_admin_app_metrics", { p_days: days });
  if (error) {
    console.error("[logistic] app metrics", error.message);
    return null;
  }
  return data as AppMetrics;
}

/** Répartition Android / iPhone (migration 20261208000002_app_metrics_by_platform.sql). */
export type PlatformStats = {
  platform: "android" | "ios";
  total: number;
  installed: number;
  period_installs: number;
  period_uninstalls: number;
  active_day: number;
  active_week: number;
  active_month: number;
  seconds: number;
};

export type AppPlatforms = {
  days: number;
  platforms: PlatformStats[];
  active_series: { day: string; android: number; ios: number }[];
};

export async function getAppPlatforms(days: number): Promise<AppPlatforms | null> {
  const c = await db();
  if (!c) return null;
  const { data, error } = await c.rpc("logistic_admin_app_platforms", { p_days: days });
  if (error) {
    console.error("[logistic] app platforms", error.message);
    return null;
  }
  return data as AppPlatforms;
}

/** Raisons de départ (codes de l'app, `DeletionReason`). */
export const DELETION_REASON_LABELS: Record<string, string> = {
  noLongerSending: "N'envoie plus de colis",
  tooExpensive: "Prix trop élevés",
  notEnoughCouriers: "Pas assez de livreurs sur ses trajets",
  badDelivery: "Problème avec une livraison",
  notEnoughJobs: "Pas assez de courses",
  lowEarnings: "Gains insuffisants",
  noLongerAvailable: "Plus le temps ou plus de moyen de transport",
  badCustomer: "Problème avec un client",
  hardToUse: "App difficile à utiliser",
  otherAccount: "Utilise un autre compte",
  privacy: "Ne veut plus partager ses données",
  other: "Autre raison",
};

/** « 1 h 05 », « 12 min », « 40 s ». */
export function formatDuration(seconds: number | null | undefined): string {
  const s = Math.round(Number(seconds ?? 0));
  if (s <= 0) return "—";
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}
