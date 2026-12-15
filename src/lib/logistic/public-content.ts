import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Locale } from "@/lib/i18n/config";
import MOOV_TEXTS_EN from "@/lib/logistic/moov-texts-en.json";

/**
 * Textes publics de l'app Jalofa Moov (ex-Jalofa Logistic), lus par les pages
 * jalofa.com/moov/… : ce sont EXACTEMENT ceux que l'app affiche, modifiés dans
 * l'admin (Textes de l'app → table `logistic_app_content`). Lecture sans
 * session par les fonctions `logistic_app_page` et `logistic_app_config`
 * (accordées à `anon`, migration 20261125000003_admin_control_center.sql du
 * projet Logistic). Aucune donnée personnelle ici.
 */

export type MoovSection = { title: string; body: string };

/** Les pages publiques et la (ou les) page(s) de l'app qu'elles affichent. */
export const MOOV_PAGES = {
  conditions: {
    titleFr: "Conditions d'utilisation",
    titleIt: "Condizioni d'uso",
    titleEn: "Terms of use",
    parts: [
      { key: "terms_sender", fr: "Pour les clients", it: "Per i clienti", en: "For customers" },
      { key: "terms_courier", fr: "Pour les livreurs et voyageurs", it: "Per i corrieri e i viaggiatori", en: "For couriers and travellers" },
    ],
  },
  "termes-livreur": {
    titleFr: "Termes livreur",
    titleIt: "Termini per i corrieri",
    titleEn: "Courier terms",
    parts: [{ key: "courier_terms", fr: null, it: null, en: null }],
  },
  confidentialite: {
    titleFr: "Confidentialité",
    titleIt: "Privacy",
    titleEn: "Privacy",
    parts: [
      { key: "privacy_sender", fr: "Pour les clients", it: "Per i clienti", en: "For customers" },
      { key: "privacy_courier", fr: "Pour les livreurs et voyageurs", it: "Per i corrieri e i viaggiatori", en: "For couriers and travellers" },
    ],
  },
  "objets-interdits": {
    titleFr: "Objets interdits",
    titleIt: "Oggetti vietati",
    titleEn: "Prohibited items",
    parts: [{ key: "prohibited", fr: null, it: null, en: null }],
  },
  faq: {
    titleFr: "Questions fréquentes",
    titleIt: "Domande frequenti",
    titleEn: "Frequently asked questions",
    parts: [
      { key: "faq_sender_senegal", fr: "Clients · Afrique", it: "Clienti · Africa", en: "Customers · Africa" },
      { key: "faq_sender_europe", fr: "Clients · Europe", it: "Clienti · Europa", en: "Customers · Europe" },
      { key: "faq_courier", fr: "Livreurs et voyageurs", it: "Corrieri e viaggiatori", en: "Couriers and travellers" },
    ],
  },
} as const;

export type MoovPageSlug = keyof typeof MOOV_PAGES;

export function isMoovPageSlug(v: string): v is MoovPageSlug {
  return Object.prototype.hasOwnProperty.call(MOOV_PAGES, v);
}

/** Titre d'une page dans la langue demandée. */
export function moovPageTitle(slug: MoovPageSlug, locale: Locale): string {
  const p = MOOV_PAGES[slug];
  return locale === "it" ? p.titleIt : locale === "en" ? p.titleEn : p.titleFr;
}

/** Intitulé d'une partie de page (« Pour les clients »…), ou null. */
export function moovPartHeading(
  part: { fr: string | null; it: string | null; en: string | null },
  locale: Locale,
): string | null {
  return locale === "it" ? part.it : locale === "en" ? part.en : part.fr;
}

export type MoovConfig = {
  commissionPercent: number;
  serviceFeePercent: number;
  /** Jours entre la livraison et le versement au livreur (Réglages). */
  payoutDelayDays: number;
  /** Délais de réponse du livreur : en ville (minutes), voyage et voyage en Europe (heures). */
  responseLocalMinutes: number;
  responseTripHours: number;
  responseTripEuropeHours: number;
  /** « Inviter un ami » ouvert (Réglages). */
  referralEnabled: boolean;
  storeUrl: string | null;
  /** Fiche App Store (iPhone) : `ios_store_url` de l'admin, ou LOGISTIC_APP_STORE_URL. */
  appStoreUrl: string | null;
  supportEmail: string | null;
  supportWhatsapp: string | null;
};

function anonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Même rendu que l'app (`RemoteConfig.percentLabel`) : 6 → « 6 », 2.5 → « 2,5 ». */
function percentLabel(v: number): string {
  const s = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, "");
  return s.replace(".", ",");
}

/** Même rendu que l'app : « 3 jours » / « 3 giorni » / « 3 days », « 1 jour »… */
export function delayLabel(days: number, locale: Locale): string {
  if (locale === "it") return `${days} ${days > 1 ? "giorni" : "giorno"}`;
  if (locale === "en") return `${days} day${days > 1 ? "s" : ""}`;
  return `${days} jour${days > 1 ? "s" : ""}`;
}

const PLAY = "https://play.google.com/";
const APP_STORE = "https://apps.apple.com/";

function appStore(v: string | null): string | null {
  return v?.startsWith(APP_STORE) ? v : null;
}

/** Réglages publics de l'app (valeurs par défaut = règles du 26/11/2026). */
export async function getMoovConfig(): Promise<MoovConfig> {
  const fallback: MoovConfig = {
    commissionPercent: 10,
    serviceFeePercent: 0,
    payoutDelayDays: 3,
    responseLocalMinutes: 30,
    responseTripHours: 24,
    responseTripEuropeHours: 3,
    referralEnabled: true,
    storeUrl: null,
    appStoreUrl: null,
    supportEmail: null,
    supportWhatsapp: null,
  };
  const envStore = process.env.LOGISTIC_PLAY_STORE_URL?.trim();
  if (envStore?.startsWith(PLAY)) fallback.storeUrl = envStore;
  const envAppStore = process.env.LOGISTIC_APP_STORE_URL?.trim();
  if (envAppStore?.startsWith(APP_STORE)) fallback.appStoreUrl = envAppStore;

  const db = anonClient();
  if (!db) return fallback;
  try {
    const { data, error } = await db.rpc("logistic_app_config");
    if (error || !data || typeof data !== "object") return fallback;
    const c = data as Record<string, unknown>;
    const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
    const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
    return {
      commissionPercent: num(c.commission_percent, fallback.commissionPercent),
      serviceFeePercent: num(c.service_fee_percent, fallback.serviceFeePercent),
      payoutDelayDays: num(c.payout_delay_days, fallback.payoutDelayDays),
      responseLocalMinutes: num(c.response_local_minutes, fallback.responseLocalMinutes),
      responseTripHours: num(c.response_trip_hours, fallback.responseTripHours),
      responseTripEuropeHours: num(c.response_trip_europe_hours, fallback.responseTripEuropeHours),
      referralEnabled: c.referral_enabled !== false,
      // Bouton « Télécharger » seulement quand LOGISTIC_PLAY_STORE_URL est posée
      // dans Vercel (fiche Play Store publique) : le `store_url` de l'admin a une
      // valeur par défaut qui mènerait à une page introuvable avant la sortie.
      storeUrl: fallback.storeUrl,
      // Vide tant que l'app n'est pas sur l'App Store (Réglages de l'admin).
      appStoreUrl: fallback.appStoreUrl ?? appStore(str(c.ios_store_url)),
      supportEmail: str(c.support_email),
      supportWhatsapp: str(c.support_whatsapp),
    };
  } catch {
    return fallback;
  }
}

/**
 * Une page de textes de l'app dans la langue demandée (italien ou anglais vide
 * → français), lue dans la base : l'admin écrit les trois langues (anglais
 * depuis le 08/12/2026, migration 20261208000005_app_texts_english.sql).
 * Si la page n'a encore aucun anglais en base, ou si la base ne répond pas, la
 * version anglaise montre les textes anglais intégrés à l'app, copiés dans
 * `moov-texts-en.json` (`tool/export_help_en.py` du projet de l'app).
 */
export async function getMoovSections(
  key: string,
  locale: Locale,
  config: MoovConfig,
): Promise<MoovSection[]> {
  const fill = (s: string) =>
    s
      .replaceAll("{commission}", percentLabel(config.commissionPercent).replace(",", locale === "en" ? "." : ","))
      .replaceAll("{frais_service}", percentLabel(config.serviceFeePercent))
      .replaceAll("{delai_versement}", delayLabel(config.payoutDelayDays, locale));
  const builtInEnglish = () =>
    ((MOOV_TEXTS_EN as Record<string, MoovSection[] | undefined>)[key] ?? []).map((s) => ({
      title: fill(s.title),
      body: fill(s.body),
    }));
  const db = anonClient();
  if (!db) return locale === "en" ? builtInEnglish() : [];
  try {
    const { data, error } = await db.rpc("logistic_app_page", { p_key: key });
    if (error || !Array.isArray(data)) return locale === "en" ? builtInEnglish() : [];
    const rows = data as Record<string, unknown>[];
    const str = (e: Record<string, unknown>, k: string) => (typeof e[k] === "string" ? (e[k] as string).trim() : "");
    if (locale === "en" && !rows.some((e) => str(e, "title_en"))) return builtInEnglish();
    return rows
      .map((e) => {
        const pick = (field: "title" | "body") => {
          const own = locale === "fr" ? "" : str(e, `${field}_${locale}`);
          return own || str(e, `${field}_fr`);
        };
        return { title: fill(pick("title")), body: fill(pick("body")) };
      })
      .filter((s) => s.title && s.body);
  } catch {
    return locale === "en" ? builtInEnglish() : [];
  }
}

