"use server";

import { revalidatePath } from "next/cache";

import { isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/logistic/labels";
import type { ActionResult } from "@/lib/actions/logistic";

/**
 * Actions de l'admin Logistic pour les versements Stripe du lundi et le
 * blocage d'un versement (migration 20261127000001 du projet Logistic).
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

type StripePayoutResult = {
  sent: { deliveryId: string; courierId: string; amountCents: number; transferId: string }[];
  failed: { deliveryId: string; courierId: string; amountCents: number; reason: string }[];
};

/**
 * Versements Stripe du lundi : l'Edge Function logistic-stripe-payouts crée un
 * transfert Stripe par envoi versable vers le compte Stripe du GP. Appelée avec
 * la SESSION de l'admin : la base vérifie qu'il est admin avant tout transfert.
 * `courierId` : un seul livreur ; sinon tous.
 */
export async function validateStripePayouts(courierId?: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "La base de données n'est pas connectée." };
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { ok: false, error: "Reconnectez-vous." };
  const { data, error } = await supabase.functions.invoke("logistic-stripe-payouts", {
    body: courierId ? { courierId } : {},
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (error) {
    let message = error.message;
    try {
      const ctx = (error as { context?: Response }).context;
      const body = ctx ? ((await ctx.json()) as { error?: string }) : null;
      if (body?.error) message = body.error;
    } catch {
      /* message par défaut */
    }
    return { ok: false, error: message };
  }
  const r = data as StripePayoutResult;
  const total = r.sent.reduce((s, x) => s + x.amountCents, 0);
  for (const p of [`${ROOT}/versements`, `${ROOT}/finances`, `${ROOT}/envois`]) revalidatePath(p);
  revalidatePath(ROOT, "layout");
  if (r.failed.length > 0) {
    const reasons = [...new Set(r.failed.map((f) => f.reason))].join(" ");
    return {
      ok: false,
      error: `${r.sent.length} envoi${r.sent.length > 1 ? "s" : ""} versé${r.sent.length > 1 ? "s" : ""} (${formatMoney(total, "EUR")}), ${r.failed.length} en échec : ${reasons}`,
    };
  }
  if (r.sent.length === 0) return { ok: true, message: "Rien à verser par Stripe pour l'instant." };
  return {
    ok: true,
    message: `${formatMoney(total, "EUR")} envoyés par Stripe · ${r.sent.length} envoi${r.sent.length > 1 ? "s" : ""}`,
  };
}
