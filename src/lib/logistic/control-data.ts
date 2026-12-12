import "server-only";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { logisticAdminDb as db, logisticRows as rows, type Place } from "@/lib/logistic/data";

/**
 * Lectures des pages « piloter l'app sans recoder » (migration
 * 20261125000003_admin_control_center.sql) : réglages, textes de l'app,
 * annonces, notifications envoyées, avis, voyages, parrainage, photos.
 * Même garde que data.ts : rien n'est lu si l'appelant n'est pas admin.
 */

// ------------------------------------------------------------------ réglages
export type AppSettings = {
  commission_percent: number;
  service_fee_percent: number;
  response_local_minutes: number;
  response_trip_hours: number;
  response_trip_europe_hours: number;
  referral_enabled: boolean;
  referral_credit_1_fcfa: number;
  referral_credit_5_fcfa: number;
  referral_credit_10_fcfa: number;
  free_delivery_cap_fcfa: number;
  support_phone: string | null;
  support_whatsapp: string | null;
  support_email: string | null;
  support_hours_fr: string | null;
  support_hours_it: string | null;
  min_build: number;
  latest_build: number;
  store_url: string;
  update_message_fr: string | null;
  update_message_it: string | null;
  maintenance: boolean;
  maintenance_message_fr: string | null;
  maintenance_message_it: string | null;
  deliveries_paused: boolean;
  pause_message_fr: string | null;
  pause_message_it: string | null;
  courier_signups_open: boolean;
  /** Pièce d'identité + numéro confirmé exigés pour envoyer (migration 20261212000003). */
  sender_id_required?: boolean;
  /** Jours entre la livraison et le versement au livreur (migration 20261126000004). */
  payout_delay_days: number;
  updated_at: string;
};

export async function getAppSettings(): Promise<AppSettings | null> {
  const c = await db();
  if (!c) return null;
  const { data } = await c.from("logistic_settings").select("*").eq("id", true).maybeSingle();
  if (!data) return null;
  const s = data as AppSettings;
  return {
    ...s,
    commission_percent: Number(s.commission_percent),
    service_fee_percent: Number(s.service_fee_percent),
    payout_delay_days: Number(s.payout_delay_days ?? 3),
  };
}

export type SettingsChange = {
  id: number;
  changed_at: string;
  author: string | null;
  changes: { key: string; before: unknown; after: unknown }[];
};

export async function listSettingsLog(limit = 30): Promise<SettingsChange[]> {
  const c = await db();
  if (!c) return [];
  const log = await rows<{
    id: number;
    changed_at: string;
    changed_by: string | null;
    before: Record<string, unknown>;
    after: Record<string, unknown>;
  }>(c.from("logistic_settings_log").select("*").order("changed_at", { ascending: false }).limit(limit));
  const names = await profileNames(log.map((l) => l.changed_by));
  return log.map((l) => ({
    id: l.id,
    changed_at: l.changed_at,
    author: l.changed_by ? (names.get(l.changed_by) ?? null) : null,
    changes: Object.keys(l.after)
      .filter((k) => JSON.stringify(l.before[k]) !== JSON.stringify(l.after[k]))
      .map((k) => ({ key: k, before: l.before[k], after: l.after[k] })),
  }));
}

async function profileNames(ids: (string | null)[]) {
  const c = await db();
  const list = [...new Set(ids.filter((x): x is string => !!x))];
  const map = new Map<string, string>();
  if (!c || list.length === 0) return map;
  const found = await rows<{ id: string; full_name: string | null }>(
    c.from("profiles").select("id, full_name").in("id", list),
  );
  for (const p of found) if (p.full_name) map.set(p.id, p.full_name);
  return map;
}

// ------------------------------------------------------------ textes de l'app
export type ContentSection = {
  title_fr: string;
  body_fr: string;
  title_it: string;
  body_it: string;
  /** Absents tant que l'anglais n'est pas écrit (l'app et le site montrent alors le français). */
  title_en?: string;
  body_en?: string;
};

export type ContentPage = {
  key: ContentKey;
  sections: ContentSection[];
  default_sections: ContentSection[];
  updated_at: string;
};

/** Pages de l'app modifiables, dans l'ordre du menu « Info et aide ». */
export const CONTENT_PAGES = {
  faq_sender_senegal: { label: "Questions fréquentes · clients (espace Sénégal)", group: "Questions fréquentes" },
  faq_sender_europe: { label: "Questions fréquentes · clients (espace Europe)", group: "Questions fréquentes" },
  faq_courier: { label: "Questions fréquentes · livreurs", group: "Questions fréquentes" },
  prohibited: { label: "Objets interdits", group: "Règles" },
  terms_sender: { label: "Conditions d'utilisation · clients", group: "Textes légaux" },
  terms_courier: { label: "Conditions d'utilisation · livreurs", group: "Textes légaux" },
  courier_terms: { label: "Termes livreur (acceptés à l'inscription)", group: "Textes légaux" },
  privacy_sender: { label: "Confidentialité · clients", group: "Textes légaux" },
  privacy_courier: { label: "Confidentialité · livreurs", group: "Textes légaux" },
} as const;
export type ContentKey = keyof typeof CONTENT_PAGES;

export function isContentKey(k: string): k is ContentKey {
  return k in CONTENT_PAGES;
}

export async function listContentPages(): Promise<ContentPage[]> {
  const c = await db();
  if (!c) return [];
  const list = await rows<ContentPage>(c.from("logistic_app_content").select("*"));
  const order = Object.keys(CONTENT_PAGES);
  return list.filter((p) => isContentKey(p.key)).sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}

export async function getContentPage(key: ContentKey): Promise<ContentPage | null> {
  const c = await db();
  if (!c) return null;
  const { data } = await c.from("logistic_app_content").select("*").eq("key", key).maybeSingle();
  return (data as ContentPage | null) ?? null;
}

// ------------------------------------------------------------------ annonces
export type Announcement = {
  id: string;
  title_fr: string;
  body_fr: string;
  title_it: string | null;
  body_it: string | null;
  audience: "all" | "clients" | "couriers";
  region: "senegal" | "europe" | null;
  tone: "info" | "important";
  link_url: string | null;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  created_at: string;
};

export type AnnouncementState = "En ligne" | "Programmé" | "Terminé" | "Arrêté";

export async function listAnnouncements(): Promise<(Announcement & { state: AnnouncementState })[]> {
  const c = await db();
  if (!c) return [];
  const list = await rows<Announcement>(
    c.from("logistic_announcements").select("*").order("created_at", { ascending: false }).limit(100),
  );
  const now = Date.now();
  return list.map((a) => ({
    ...a,
    state: !a.is_active
      ? "Arrêté"
      : new Date(a.starts_at).getTime() > now
        ? "Programmé"
        : a.ends_at && new Date(a.ends_at).getTime() <= now
          ? "Terminé"
          : "En ligne",
  }));
}

export type Broadcast = {
  id: string;
  audience: string;
  region: string | null;
  phone: string | null;
  title_fr: string;
  body_fr: string;
  recipients: number;
  created_at: string;
  author: string | null;
};

export async function listBroadcasts(): Promise<Broadcast[]> {
  const c = await db();
  if (!c) return [];
  const list = await rows<Omit<Broadcast, "author"> & { created_by: string | null }>(
    c.from("logistic_broadcasts").select("*").order("created_at", { ascending: false }).limit(50),
  );
  const names = await profileNames(list.map((b) => b.created_by));
  return list.map((b) => ({ ...b, author: b.created_by ? (names.get(b.created_by) ?? null) : null }));
}

/** Nombre de personnes par groupe, pour l'écran d'envoi des notifications. */
export async function getAudienceCounts() {
  const c = await db();
  const empty = { clients: 0, couriers: 0, couriersPending: 0 };
  if (!c) return empty;
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const [clients, couriers, couriersPending] = await Promise.all([
    count(c.from("logistic_senders").select("id", { count: "exact", head: true }).eq("is_suspended", false)),
    count(c.from("logistic_couriers").select("id", { count: "exact", head: true }).eq("status", "approved")),
    count(c.from("logistic_couriers").select("id", { count: "exact", head: true }).eq("status", "pending")),
  ]);
  return { clients, couriers, couriersPending };
}

// ---------------------------------------------------------------------- avis
export type ReviewRow = {
  id: string;
  delivery_id: string;
  stars: number;
  comment: string | null;
  author_name: string;
  created_at: string;
  courier: { id: string; full_name: string } | null;
};

export async function listReviews(): Promise<ReviewRow[]> {
  const c = await db();
  if (!c) return [];
  return rows<ReviewRow>(
    c
      .from("logistic_reviews")
      .select("id, delivery_id, stars, comment, author_name, created_at, courier:logistic_couriers(id, full_name)")
      .order("created_at", { ascending: false })
      .limit(300),
  );
}

// ------------------------------------------------------------------- voyages
export type TripRow = {
  id: string;
  departure: string;
  capacity_kg: number;
  price_per_kg: number;
  currency: "XOF" | "EUR" | null;
  is_active: boolean;
  created_at: string;
  courier: { id: string; full_name: string; phone: string } | null;
  from_zone: Place | null;
  to_zone: Place | null;
};

const PLACE = "id, name, is_city_wide, city:logistic_cities(name, country)";

export async function listTrips(scope: "upcoming" | "past"): Promise<TripRow[]> {
  const c = await db();
  if (!c) return [];
  const today = new Date().toISOString().slice(0, 10);
  const q = c
    .from("logistic_trips")
    .select(
      `id, departure, capacity_kg, price_per_kg, currency, is_active, created_at,
       courier:logistic_couriers(id, full_name, phone),
       from_zone:logistic_zones!from_zone_id(${PLACE}),
       to_zone:logistic_zones!to_zone_id(${PLACE})`,
    );
  return rows<TripRow>(
    scope === "upcoming"
      ? q.gte("departure", today).order("departure").limit(300)
      : q.lt("departure", today).order("departure", { ascending: false }).limit(100),
  );
}

// ---------------------------------------------------------------- parrainage
export type ReferralReward = {
  id: string;
  tier: number;
  kind: "credit" | "free_delivery" | "ambassador";
  amount_fcfa: number;
  status: "available" | "used" | "given";
  created_at: string;
};

export type ReferrerRow = {
  user_id: string;
  name: string | null;
  phone: string | null;
  code: string | null;
  invited: number;
  qualified: number;
  rewards: ReferralReward[];
};

/** Fonction admin de la base : appelée avec la session (elle vérifie is_admin). */
export async function listReferrers(): Promise<ReferrerRow[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const untyped = supabase as unknown as {
    rpc: (f: string) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };
  const { data, error } = await untyped.rpc("logistic_admin_referrals");
  if (error) {
    console.error("[logistic] parrainage", error.message);
    return [];
  }
  return (data as ReferrerRow[]) ?? [];
}

// -------------------------------------------------------------------- photos
/** URL publique de la photo de profil d'une personne, ou null. */
export async function getProfilePhotoUrl(userId: string): Promise<string | null> {
  const map = await getProfilePhotoUrls([userId]);
  return map.get(userId) ?? null;
}

export async function getProfilePhotoUrls(userIds: string[]): Promise<Map<string, string>> {
  const c = await db();
  const map = new Map<string, string>();
  if (!c || userIds.length === 0) return map;
  const list = await rows<{ user_id: string; path: string }>(
    c.from("logistic_profile_photos").select("user_id, path").in("user_id", userIds.slice(0, 1000)),
  );
  for (const p of list) {
    map.set(p.user_id, c.storage.from("logistic-avatars").getPublicUrl(p.path).data.publicUrl);
  }
  return map;
}
