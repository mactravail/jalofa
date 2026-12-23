import "server-only";

import { logisticAdminDb as db, type Place } from "@/lib/logistic/data";
import type { Currency, DeliveryStatus, Vehicle } from "@/lib/logistic/labels";

/**
 * Annonces de colis publiées par les clients dans l'app (migrations
 * 20261214000001_parcel_posts.sql et 20261217000002_post_fixed_price.sql du
 * projet Logistic). À ne pas confondre avec les « Annonces » de l'admin
 * (`logistic_announcements`), qui sont les bandeaux affichés dans l'app.
 */
export type PostStatus = "open" | "booked" | "closed" | "expired";
export type PackageSize = "small" | "medium" | "large" | "xlarge" | "bulky" | "very_bulky" | "exact";

export type ParcelPostRow = {
  id: string;
  category: string;
  description: string | null;
  weight_kg: number;
  weight_min_kg: number | null;
  weight_max_kg: number | null;
  proposed_price: number | null;
  proposed_currency: Currency | null;
  price_fixed: boolean;
  pickup_address: string;
  dropoff_address: string;
  wanted_date: string;
  status: PostStatus;
  created_at: string;
  sender: { display_name: string; phone: string } | null;
  from_zone: Place | null;
  to_zone: Place | null;
  delivery: { id: string; status: DeliveryStatus } | null;
  packages: { ord: number; photo_path: string; photo_url: string | null; size: PackageSize; dims_cm: number[] | null }[];
  bids: {
    id: string;
    price: number;
    currency: Currency;
    message: string | null;
    status: "active" | "withdrawn" | "chosen" | "lost";
    created_at: string;
    courier: { id: string; full_name: string; phone: string; vehicle: Vehicle } | null;
  }[];
};

const PLACE = "id, name, is_city_wide, city:logistic_cities(name, country)";
const BUCKET = "logistic-post-photos";

/** Aujourd'hui à Dakar (UTC), comme `current_date` dans la base. */
const today = () => new Date().toISOString().slice(0, 10);

/** Les 300 dernières annonces, ou null si la lecture a échoué. */
export async function listParcelPosts(): Promise<ParcelPostRow[] | null> {
  const c = await db();
  if (!c) return null;
  const { data, error } = await c
    .from("logistic_parcel_posts")
    .select(
      `id, category, description, weight_kg, weight_min_kg, weight_max_kg, proposed_price, proposed_currency,
       price_fixed, pickup_address, dropoff_address, wanted_date, status, created_at,
       sender:logistic_senders(display_name, phone),
       from_zone:logistic_zones!from_zone_id(${PLACE}),
       to_zone:logistic_zones!to_zone_id(${PLACE}),
       delivery:logistic_deliveries(id, status),
       packages:logistic_post_packages(ord, photo_path, size, dims_cm),
       bids:logistic_post_bids(id, price, currency, message, status, created_at,
         courier:logistic_couriers(id, full_name, phone, vehicle))`,
    )
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) {
    console.error("[logistic] annonces de colis", error.message);
    return null;
  }
  const posts = (data ?? []) as unknown as ParcelPostRow[];

  // Photos privées : URL signées, valables 1 heure.
  const paths = posts.flatMap((p) => p.packages.map((k) => k.photo_path));
  const urls = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed, error: signError } = await c.storage.from(BUCKET).createSignedUrls(paths, 3600);
    if (signError) console.error("[logistic] photos des annonces", signError.message);
    for (const s of signed ?? []) if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl);
  }

  const day = today();
  return posts.map((p) => ({
    ...p,
    // La base ne ferme les annonces passées qu'une fois par nuit.
    status: p.status === "open" && p.wanted_date < day ? "expired" : p.status,
    packages: p.packages
      .map((k) => ({ ...k, photo_url: urls.get(k.photo_path) ?? null }))
      .sort((a, b) => a.ord - b.ord),
    // L'offre choisie d'abord, puis la moins chère.
    bids: [...p.bids].sort(
      (a, b) => Number(b.status === "chosen") - Number(a.status === "chosen") || a.price - b.price,
    ),
  }));
}

/** Annonces ouvertes (pastille du menu et vue Logistic). */
export async function countOpenParcelPosts(): Promise<number> {
  const c = await db();
  if (!c) return 0;
  const { count } = await c
    .from("logistic_parcel_posts")
    .select("id", { count: "exact", head: true })
    .eq("status", "open")
    .gte("wanted_date", today());
  return count ?? 0;
}
