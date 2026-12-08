/**
 * Pays de l'app Jalofa Moov (copie de `lib/features/zones/domain/countries.dart`
 * de l'app) : code ISO, nom français, nom italien et indicatif téléphonique.
 * Le serveur n'accepte que les pays où Jalofa a des villes actives
 * (`logistic_check_country`) : la page d'inscription filtre cette liste avec
 * les villes de la base.
 */
import type { Locale } from "@/lib/i18n/config";

export type MoovCountry = { code: string; fr: string; it: string; dial: string };

export const MOOV_COUNTRIES: MoovCountry[] = [
  { code: "SN", fr: "Sénégal", it: "Senegal", dial: "221" },
  { code: "IT", fr: "Italie", it: "Italia", dial: "39" },
  { code: "DE", fr: "Allemagne", it: "Germania", dial: "49" },
  { code: "SA", fr: "Arabie saoudite", it: "Arabia Saudita", dial: "966" },
  { code: "BE", fr: "Belgique", it: "Belgio", dial: "32" },
  { code: "BJ", fr: "Bénin", it: "Benin", dial: "229" },
  { code: "BF", fr: "Burkina Faso", it: "Burkina Faso", dial: "226" },
  { code: "CM", fr: "Cameroun", it: "Camerun", dial: "237" },
  { code: "CA", fr: "Canada", it: "Canada", dial: "1" },
  { code: "CV", fr: "Cap-Vert", it: "Capo Verde", dial: "238" },
  { code: "CN", fr: "Chine", it: "Cina", dial: "86" },
  { code: "CI", fr: "Côte d'Ivoire", it: "Costa d'Avorio", dial: "225" },
  { code: "AE", fr: "Émirats arabes unis", it: "Emirati Arabi Uniti", dial: "971" },
  { code: "ES", fr: "Espagne", it: "Spagna", dial: "34" },
  { code: "US", fr: "États-Unis", it: "Stati Uniti", dial: "1" },
  { code: "FR", fr: "France", it: "Francia", dial: "33" },
  { code: "GA", fr: "Gabon", it: "Gabon", dial: "241" },
  { code: "GM", fr: "Gambie", it: "Gambia", dial: "220" },
  { code: "GH", fr: "Ghana", it: "Ghana", dial: "233" },
  { code: "GN", fr: "Guinée", it: "Guinea", dial: "224" },
  { code: "GW", fr: "Guinée-Bissau", it: "Guinea-Bissau", dial: "245" },
  { code: "LU", fr: "Luxembourg", it: "Lussemburgo", dial: "352" },
  { code: "ML", fr: "Mali", it: "Mali", dial: "223" },
  { code: "MA", fr: "Maroc", it: "Marocco", dial: "212" },
  { code: "MR", fr: "Mauritanie", it: "Mauritania", dial: "222" },
  { code: "NE", fr: "Niger", it: "Niger", dial: "227" },
  { code: "NG", fr: "Nigeria", it: "Nigeria", dial: "234" },
  { code: "NL", fr: "Pays-Bas", it: "Paesi Bassi", dial: "31" },
  { code: "PT", fr: "Portugal", it: "Portogallo", dial: "351" },
  { code: "GB", fr: "Royaume-Uni", it: "Regno Unito", dial: "44" },
  { code: "CH", fr: "Suisse", it: "Svizzera", dial: "41" },
  { code: "TG", fr: "Togo", it: "Togo", dial: "228" },
  { code: "TN", fr: "Tunisie", it: "Tunisia", dial: "216" },
  { code: "TR", fr: "Turquie", it: "Turchia", dial: "90" },
];

export function moovCountry(code: string | null | undefined): MoovCountry | undefined {
  return MOOV_COUNTRIES.find((c) => c.code === code);
}

/** Nom du pays dans la langue de la page (anglais : nom officiel donné par `Intl`). */
export function moovCountryName(c: MoovCountry, locale: Locale): string {
  if (locale === "it") return c.it;
  if (locale === "en") {
    try {
      return new Intl.DisplayNames(["en"], { type: "region" }).of(c.code) ?? c.fr;
    } catch {
      return c.fr;
    }
  }
  return c.fr;
}

/**
 * Numéro au format international (+221771234567), comme le serveur l'exige
 * (`^\+[0-9]{8,15}$`). Accepte « +39 333… », « 0039 333… » ou un numéro local
 * (« 77 123 45 67 », « 06 12 34 56 78 ») complété par l'indicatif du pays.
 * En Italie le 0 de tête fait partie du numéro ; ailleurs il est retiré.
 */
export function normalizeMoovPhone(raw: string, countryCode: string): string {
  let v = raw.replace(/[\s.\-()/]/g, "");
  if (v.startsWith("00")) v = `+${v.slice(2)}`;
  if (v.startsWith("+")) return v;
  const c = moovCountry(countryCode);
  if (!c || v === "") return v;
  if (countryCode !== "IT" && v.startsWith("0")) v = v.slice(1);
  return `+${c.dial}${v}`;
}

export const MOOV_VEHICLES = [
  { value: "avion", fr: "Avion", it: "Aereo", en: "Plane" },
  { value: "voiture", fr: "Voiture", it: "Auto", en: "Car" },
  { value: "moto", fr: "Moto", it: "Moto", en: "Motorbike" },
  { value: "velo", fr: "Vélo", it: "Bici", en: "Bike" },
  { value: "autre", fr: "Autre", it: "Altro", en: "Other" },
] as const;

export type MoovVehicle = (typeof MOOV_VEHICLES)[number]["value"];

/** Version des Conditions + Termes livreur acceptés (même valeur que l'app). */
export const MOOV_COURIER_TERMS_VERSION = "2026-11-22";
