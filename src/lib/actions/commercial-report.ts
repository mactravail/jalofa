"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/actions/logistic";
import { isSupabaseConfigured } from "@/lib/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Le commercial envoie sa déclaration du mois : avis Store obtenus, clients,
 * un mot facultatif et jusqu'à 5 captures. Les captures partent avec SA
 * session dans `logistic-commercial-proofs/<uid>/` (même policy que les avis),
 * puis `logistic_commercial_submit_report` (migration 20261218000001) contrôle
 * tout et enregistre la déclaration « à vérifier » par Jalofa.
 */

const BUCKET = "logistic-commercial-proofs";
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_FILES = 5;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic" };

function count(v: unknown): number | null {
  const s = String(v ?? "").trim();
  if (!/^\d{1,5}$/.test(s)) return null;
  const n = Number(s);
  return n <= 10000 ? n : null;
}

/** Dépose UNE capture (appelée une fois par capture : chaque envoi reste sous la limite de 4 Mo). */
export async function uploadReportProof(form: FormData): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  if (!isSupabaseConfigured()) return { ok: false, error: "La base de données n'est pas connectée." };
  const file = form.get("proof");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Capture vide." };
  const ext = EXT[file.type];
  if (!ext) return { ok: false, error: "Les captures doivent être des images (JPG, PNG, WebP)." };
  if (file.size > MAX_BYTES) return { ok: false, error: "Image trop lourde (4 Mo au plus)." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Reconnectez-vous." };
  const path = `${auth.user.id}/${randomUUID()}.${ext}`;
  const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) return { ok: false, error: "Une capture n'a pas pu être envoyée. Réessayez." };
  return { ok: true, path };
}

export async function submitCommercialReport(input: {
  month: string;
  reviews: string;
  clients: string;
  note: string;
  proofPaths: string[];
}): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "La base de données n'est pas connectée." };
  const month = String(input.month ?? "");
  const reviews = count(input.reviews);
  const clients = count(input.clients);
  const note = String(input.note ?? "").trim();
  const paths = Array.isArray(input.proofPaths) ? input.proofPaths.map(String) : [];

  if (!/^\d{4}-\d{2}$/.test(month)) return { ok: false, error: "Choisissez le mois." };
  if (reviews === null || clients === null) return { ok: false, error: "Indiquez un nombre d'avis et de clients (0 à 10 000)." };
  if (reviews === 0 && clients === 0) return { ok: false, error: "Indiquez au moins un avis ou un client." };
  if (note.length > 500) return { ok: false, error: "Message trop long (500 caractères au plus)." };
  if (/[<>]/.test(note)) return { ok: false, error: "Le message ne peut pas contenir < ou >." };
  if (paths.length > MAX_FILES) return { ok: false, error: `${MAX_FILES} captures au plus.` };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Reconnectez-vous." };
  // Seules SES captures (la base le vérifie aussi) : jamais de suppression hors de son dossier.
  const own = new RegExp(`^${auth.user.id}/[0-9a-f-]{36}\\.(jpg|png|webp|heic)$`);
  if (paths.some((p) => !own.test(p))) return { ok: false, error: "Capture introuvable." };

  const { error } = await (supabase as unknown as {
    rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ error: { message: string } | null }>;
  }).rpc("logistic_commercial_submit_report", {
    p_month: `${month}-01`,
    p_reviews: reviews,
    p_clients: clients,
    p_note: note || null,
    p_proof_paths: paths,
  });

  if (error) {
    await removeQuietly(paths);
    return { ok: false, error: error.message };
  }
  revalidatePath("/logistic/commercial");
  return { ok: true, message: "Déclaration envoyée : Jalofa la vérifie avant votre versement." };
}

/** Rien n'est enregistré : les captures déjà déposées ne servent plus. */
async function removeQuietly(paths: string[]) {
  if (paths.length === 0) return;
  try {
    await createAdminClient().storage.from(BUCKET).remove(paths);
  } catch {
    /* fichiers orphelins sans conséquence (bucket privé) */
  }
}
