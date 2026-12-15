"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/actions/logistic";
import { logisticAdminDb as db } from "@/lib/logistic/data";

const STATUSES = ["new", "approved", "rejected"] as const;

/** Accepter, refuser ou rouvrir une inscription « point de récupération ». Admin seulement. */
export async function setPickupPointStatus(id: string, status: (typeof STATUSES)[number]): Promise<ActionResult> {
  const c = await db();
  if (!c) return { ok: false, error: "Réservé à l'administration." };
  if (!STATUSES.includes(status)) return { ok: false, error: "Statut inconnu." };
  const { error } = await c.from("logistic_pickup_point_requests").update({ status }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/logistic/points-de-recuperation");
  return { ok: true };
}
