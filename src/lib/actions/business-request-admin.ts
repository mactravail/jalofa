"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/actions/logistic";
import { logisticAdminDb as db } from "@/lib/logistic/data";

/** Marquer une demande pro comme traitée (ou la rouvrir). Admin seulement. */
export async function setBusinessRequestStatus(id: string, status: "new" | "done"): Promise<ActionResult> {
  const c = await db();
  if (!c) return { ok: false, error: "Réservé à l'administration." };
  const { error } = await c.from("logistic_business_requests").update({ status }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/logistic/demandes-pros");
  return { ok: true };
}
