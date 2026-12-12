"use server";

import { revalidatePath } from "next/cache";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/logistic";

/**
 * Actions des pages « piloter l'app sans recoder » : réglages, textes,
 * annonces, notifications, modération. Comme les autres actions Logistic,
 * elles appellent les fonctions `logistic_admin_*` avec la SESSION de l'admin :
 * la base vérifie elle-même `is_admin()` et valide chaque valeur.
 */

const ROOT = "/admin/logistic";

async function rpc(fn: string, args: Record<string, unknown>) {
  if (!isSupabaseConfigured()) {
    return { data: null, error: { message: "La base de données n'est pas connectée." } };
  }
  const supabase = await createClient();
  const untyped = supabase as unknown as {
    rpc: (
      f: string,
      a: Record<string, unknown>,
    ) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };
  return untyped.rpc(fn, args);
}

function done(error: { message: string } | null, paths: string[], message?: string): ActionResult {
  if (error) return { ok: false, error: error.message };
  for (const p of paths) revalidatePath(p);
  revalidatePath(ROOT, "layout");
  return { ok: true, message };
}

// ------------------------------------------------------------------ réglages
/** Seuls les champs présents changent ; la base vérifie chaque valeur. */
export async function saveAppSettings(patch: Record<string, string | number | boolean | null>): Promise<ActionResult> {
  // Pièce d'identité des clients : fonction à part (migration 20261212000003).
  const { sender_id_required: idRequired, ...rest } = patch;
  if (idRequired !== undefined) {
    const { error } = await rpc("logistic_admin_set_sender_id_required", { p_on: idRequired === true });
    if (error) return done(error, []);
    if (Object.keys(rest).length === 0) return done(null, [`${ROOT}/reglages`, ROOT]);
  }
  const { error } = await rpc("logistic_admin_save_settings", { p: rest });
  return done(error, [`${ROOT}/reglages`, ROOT]);
}

// ------------------------------------------------------------ textes de l'app
export type SectionInput = {
  title_fr: string;
  body_fr: string;
  title_it: string;
  body_it: string;
  title_en: string;
  body_en: string;
};

export async function saveAppContent(key: string, sections: SectionInput[]): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_save_content", { p_key: key, p_sections: sections });
  return done(error, [`${ROOT}/textes`, `${ROOT}/textes/${key}`]);
}

export async function resetAppContent(key: string): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_reset_content", { p_key: key });
  return done(error, [`${ROOT}/textes`, `${ROOT}/textes/${key}`]);
}

// ------------------------------------------------------------------ annonces
export type AnnouncementInput = {
  id: string | null;
  titleFr: string;
  bodyFr: string;
  titleIt: string;
  bodyIt: string;
  audience: "all" | "clients" | "couriers";
  region: "senegal" | "europe" | null;
  tone: "info" | "important";
  linkUrl: string;
  /** ISO, ou null = maintenant. */
  startsAt: string | null;
  /** ISO, ou null = sans fin. */
  endsAt: string | null;
  active: boolean;
};

export async function saveAnnouncement(a: AnnouncementInput): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_save_announcement", {
    p_id: a.id,
    p_title_fr: a.titleFr,
    p_body_fr: a.bodyFr,
    p_title_it: a.titleIt || null,
    p_body_it: a.bodyIt || null,
    p_audience: a.audience,
    p_region: a.audience === "couriers" ? null : a.region,
    p_tone: a.tone,
    p_link_url: a.linkUrl || null,
    p_starts_at: a.startsAt,
    p_ends_at: a.endsAt,
    p_active: a.active,
  });
  return done(error, [`${ROOT}/annonces`]);
}

export async function deleteAnnouncement(id: string): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_delete_announcement", { p_id: id });
  return done(error, [`${ROOT}/annonces`]);
}

export type BroadcastInput = {
  audience: "all" | "clients" | "couriers" | "couriers_pending" | "person";
  region: "senegal" | "europe" | null;
  phone: string;
  titleFr: string;
  bodyFr: string;
  titleIt: string;
  bodyIt: string;
};

export async function sendBroadcast(b: BroadcastInput): Promise<ActionResult> {
  const { data, error } = await rpc("logistic_admin_broadcast", {
    p_audience: b.audience,
    p_region: b.audience === "clients" ? b.region : null,
    p_phone: b.audience === "person" ? b.phone : null,
    p_title_fr: b.titleFr,
    p_body_fr: b.bodyFr,
    p_title_it: b.titleIt || null,
    p_body_it: b.bodyIt || null,
  });
  const n = typeof data === "number" ? data : 0;
  return done(error, [`${ROOT}/annonces`], `Notification envoyée à ${n} personne${n > 1 ? "s" : ""}.`);
}

// ---------------------------------------------------------------- modération
export async function deleteReview(id: string): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_delete_review", { p_review: id });
  return done(error, [`${ROOT}/avis`]);
}

export async function removeProfilePhoto(userId: string): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_remove_profile_photo", { p_user: userId });
  return done(error, [`${ROOT}/livreurs/${userId}`, `${ROOT}/expediteurs`]);
}

export async function setTripActive(tripId: string, active: boolean, note: string | null): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_trip_active", {
    p_trip: tripId,
    p_active: active,
    p_note: note,
  });
  return done(error, [`${ROOT}/voyages`, `${ROOT}/livreurs`]);
}

export async function setReferralRewardStatus(
  rewardId: string,
  status: "available" | "used" | "given",
): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_referral_reward_status", {
    p_reward: rewardId,
    p_status: status,
  });
  return done(error, [`${ROOT}/parrainage`]);
}

// -------------------------------------------------------------- statistiques
/** Relance la vérification des désinstallations et l'import Google Play. */
export async function refreshAppStats(): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_refresh_app_stats", {});
  return done(
    error,
    [`${ROOT}/statistiques`],
    "Actualisation lancée : rechargez la page dans une minute.",
  );
}
