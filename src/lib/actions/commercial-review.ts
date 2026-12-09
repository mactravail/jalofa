"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/actions/logistic";
import { isSupabaseConfigured } from "@/lib/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Le commercial dépose la capture de l'avis Store laissé par un filleul.
 * La photo part avec SA session dans le bucket privé
 * `logistic-commercial-proofs/<uid>/` (policy : commercial actif, son dossier,
 * extension d'image), puis `logistic_commercial_submit_review` vérifie que
 * c'est bien son filleul et enregistre l'avis « à vérifier » par l'admin.
 */

const BUCKET = "logistic-commercial-proofs";
const MAX_BYTES = 4 * 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic" };

export async function submitStoreReview(form: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "La base de données n'est pas connectée." };
  const referee = String(form.get("referee") ?? "");
  const store = String(form.get("store") ?? "");
  const file = form.get("proof");
  if (!/^[0-9a-f-]{36}$/i.test(referee)) return { ok: false, error: "Filleul inconnu." };
  if (store !== "google_play" && store !== "app_store") return { ok: false, error: "Choisissez le store." };
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Ajoutez la capture de l'avis." };
  const ext = EXT[file.type];
  if (!ext) return { ok: false, error: "La capture doit être une image (JPG, PNG, WebP)." };
  if (file.size > MAX_BYTES) return { ok: false, error: "Image trop lourde (4 Mo au plus)." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Reconnectez-vous." };

  const path = `${auth.user.id}/${randomUUID()}.${ext}`;
  const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) return { ok: false, error: "La capture n'a pas pu être envoyée. Réessayez." };

  const { error } = await (supabase as unknown as {
    rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ error: { message: string } | null }>;
  }).rpc("logistic_commercial_submit_review", { p_referee: referee, p_store: store, p_proof_path: path });

  if (error) {
    // Pas d'avis enregistré : la capture ne sert à rien, on la retire.
    try {
      await createAdminClient().storage.from(BUCKET).remove([path]);
    } catch {
      /* fichier orphelin sans conséquence (bucket privé) */
    }
    return { ok: false, error: error.message };
  }
  revalidatePath("/logistic/commercial");
  return { ok: true, message: "Capture envoyée : Jalofa va vérifier l'avis." };
}
