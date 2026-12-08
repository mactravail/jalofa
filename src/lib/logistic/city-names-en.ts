/**
 * Noms anglais des villes de Jalofa Moov (copie de
 * `lib/features/zones/domain/city_names_en.dart` de l'app, même règle) : la base
 * ne garde que le nom français (`name`) et le nom italien (`name_it`).
 *
 * Nom anglais connu (clé = nom français) ; sinon, pour l'Italie, le nom
 * italien (Bergamo, Verona…) ; sinon le nom français.
 */
export function englishCityName(frName: string, countryCode: string, itName: string | null): string {
  return ENGLISH_CITY_NAMES[frName] ?? (countryCode === "IT" ? (itName ?? frName) : frName);
}

const ENGLISH_CITY_NAMES: Record<string, string> = {
  // Italie
  Turin: "Turin",
  Milan: "Milan",
  Venise: "Venice",
  Padoue: "Padua",
  Mantoue: "Mantua",
  Gênes: "Genoa",
  Florence: "Florence",
  Rome: "Rome",
  Naples: "Naples",
  Syracuse: "Syracuse",
  // Ailleurs
  Bruxelles: "Brussels",
  Anvers: "Antwerp",
  Genève: "Geneva",
  Barcelone: "Barcelona",
  Séville: "Seville",
  Saragosse: "Zaragoza",
  Lisbonne: "Lisbon",
  Francfort: "Frankfurt",
  Hambourg: "Hamburg",
  Londres: "London",
  Philadelphie: "Philadelphia",
  Djeddah: "Jeddah",
};
