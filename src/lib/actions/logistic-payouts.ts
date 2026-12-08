"use server";

import { revalidatePath } from "next/cache";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/logistic";

/**
 * Action de l'admin Logistic pour le blocage d'un versement (migration
 * 20261127000001 du projet Logistic). Les versements Stripe automatiques ont
 * été retirés le 08/12/2026 : tout est versé à la main.
 * Appelées avec la SESSION de l'admin : la base vérifie elle-même is_admin().
 */

const ROOT = "/admin/logistic";

async function rpc(fn: string, args: Record<string, unknown>) {
  if (!isSupabaseConfigured()) {
    return { data: null, error: { message: "La base de données n'est pas connectée." } };
  }
  const supabase = await createClient();
  const untyped = supabase as unknown as {
    rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };
  return untyped.rpc(fn, args);
}

function done(error: { message: string } | null, paths: string[], message?: string): ActionResult {
  if (error) return { ok: false, error: error.message };
  for (const p of paths) revalidatePath(p);
  revalidatePath(ROOT, "layout");
  return { ok: true, message };
}

/**
 * Suspendre (motif obligatoire) ou rendre le versement d'un envoi au livreur
 * (migration 20261127000001 du projet Logistic). Le livreur est prévenu.
 */
export async function setPayoutHold(input: {
  deliveryId: string;
  courierId: string | null;
  hold: boolean;
  reason: string | null;
}): Promise<ActionResult> {
  const { error } = await rpc("logistic_admin_set_payout_hold", {
    p_delivery: input.deliveryId,
    p_hold: input.hold,
    p_reason: input.reason,
  });
  return done(
    error,
    [
      `${ROOT}/versements`,
      `${ROOT}/envois/${input.deliveryId}`,
      ...(input.courierId ? [`${ROOT}/livreurs/${input.courierId}`] : []),
    ],
    input.hold ? "Versement suspendu · le livreur est prévenu" : "Versement rendu possible",
  );
}
