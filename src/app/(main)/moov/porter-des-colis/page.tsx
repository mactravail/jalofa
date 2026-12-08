import type { Metadata } from "next";

import { CourierSignupForm, type Place } from "@/components/moov-home/courier-signup-form";
import type { Locale } from "@/lib/i18n/config";
import { pickText } from "@/lib/i18n/pick";
import { getLocale } from "@/lib/i18n/server";
import { englishCityName } from "@/lib/logistic/city-names-en";
import { MOOV_COUNTRIES, moovCountryName } from "@/lib/logistic/countries";
import { isSupabaseConfigured } from "@/lib/queries";
import { createClient, getAuthUser } from "@/lib/supabase/server";

// « Offrir un trajet » : inscription pour porter des colis depuis le site
// (28/11/2026). Le formulaire suit celui de l'app (nom, pays, téléphone,
// transport, lieux), plus la photo recto verso de la pièce d'identité, un selfie avec la pièce et
// l'acceptation des conditions. Action : src/lib/logistic/courier-signup.ts.

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await getLocale());
  return {
    title: t("Porter des colis — Jalofa Moov", "Porta pacchi — Jalofa Moov", "Carry parcels — Jalofa Moov"),
    description: t(
      "Inscrivez-vous à Jalofa Moov pour porter des colis pendant vos voyages.",
      "Iscriviti a Jalofa Moov per portare pacchi durante i tuoi viaggi.",
      "Sign up to Jalofa Moov to carry parcels on your trips.",
    ),
  };
}

type CityRow = { id: string; name: string; name_it: string | null; country_code: string; sort_order: number };
type ZoneRow = { id: string; name: string; city_id: string; is_city_wide: boolean; sort_order: number };

async function loadPlaces(locale: Locale): Promise<{ places: Place[]; countryCodes: Set<string> }> {
  if (!isSupabaseConfigured()) return { places: [], countryCodes: new Set() };
  const supabase = await createClient();
  const [{ data: cities }, { data: zones }] = await Promise.all([
    supabase.from("logistic_cities").select("id, name, name_it, country_code, sort_order").eq("is_active", true),
    supabase.from("logistic_zones").select("id, name, city_id, is_city_wide, sort_order").eq("is_active", true),
  ]);
  const cityById = new Map(((cities ?? []) as CityRow[]).map((c) => [c.id, c]));
  const places: Place[] = [];
  for (const z of (zones ?? []) as ZoneRow[]) {
    const city = cityById.get(z.city_id);
    if (!city) continue;
    const cityName =
      locale === "en"
        ? englishCityName(city.name, city.country_code, city.name_it)
        : (locale === "it" && city.name_it) || city.name;
    places.push({
      id: z.id,
      label: z.is_city_wide ? cityName : `${z.name} · ${cityName}`,
      country: city.country_code,
      cityWide: z.is_city_wide,
      order: city.sort_order * 1000 + (z.is_city_wide ? 0 : 1 + z.sort_order),
    });
  }
  places.sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
  return { places, countryCodes: new Set(places.map((p) => p.country)) };
}

export default async function CourierSignupPage() {
  const locale = await getLocale();
  const t = pickText(locale);
  const [{ places, countryCodes }, user] = await Promise.all([loadPlaces(locale), getAuthUser()]);
  const countries = MOOV_COUNTRIES.filter((c) => countryCodes.has(c.code)).map((c) => ({
    code: c.code,
    name: moovCountryName(c, locale),
  }));
  // Pays dans l'ordre alphabétique de la langue (le Sénégal et l'Italie d'abord, comme avant).
  if (locale === "en") {
    const head = countries.filter((c) => c.code === "SN" || c.code === "IT");
    const rest = countries.filter((c) => c.code !== "SN" && c.code !== "IT").sort((a, b) => a.name.localeCompare(b.name, "en"));
    countries.splice(0, countries.length, ...head, ...rest);
  }

  return (
    <div className="bg-[#e2dcce] text-[#000000]">
      <div className="@container mx-auto max-w-2xl px-5 pt-12 pb-20 sm:pt-16">
        <p className="text-sm text-[#000000]/55">Jalofa Moov</p>
        {/* Une seule ligne, sur toute la largeur de la colonne : la taille suit la
            largeur du conteneur (cqw), réglée selon la longueur du titre FR / IT. */}
        <h1
          className={`mt-2 whitespace-nowrap font-extrabold leading-[1.05] tracking-[-0.02em] ${locale === "it" ? "text-[9.5cqw]" : locale === "en" ? "text-[7.1cqw]" : "text-[6.3cqw]"}`}
        >
          {t("Gagnez de l'argent en voyageant", "Guadagna viaggiando", "Earn money while you travel")}
        </h1>
        <CourierSignupForm
          countries={countries}
          places={places}
          signedIn={user != null && !user.is_anonymous}
        />
      </div>
    </div>
  );
}
