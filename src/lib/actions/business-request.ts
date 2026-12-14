"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { isSupabaseConfigured } from "@/lib/queries";

/**
 * Formulaire « Beaucoup d'envois ? » de jalofa.com/moov/entreprises (14/12/2026).
 *
 * 1. La demande est enregistrée dans `logistic_business_requests` (clé de service :
 *    la table n'a aucune policy), pour qu'aucune ne se perde ; l'admin la voit dans
 *    /admin/logistic/demandes-pros.
 * 2. Puis elle part par e-mail à Jalofa avec Resend (API HTTP, pas de paquet) :
 *    `RESEND_API_KEY` dans Vercel. Destinataire : `MOOV_CONTACT_EMAIL`, sinon
 *    l'adresse du support. Expéditeur : `MOOV_CONTACT_FROM`, sinon l'adresse de test
 *    de Resend (qui n'écrit qu'au titulaire du compte Resend). « Répondre » écrit à
 *    la personne (reply_to).
 *
 * Anti-abus : champ piège invisible, 3 demandes par heure et par adresse IP
 * (empreinte seulement, jamais l'adresse), longueurs bornées.
 */

export type BusinessRequestState = { ok: true } | { ok: false; error: string } | null;

const KINDS = ["company", "shop", "ecommerce", "moving", "other"] as const;
const VOLUMES = ["lt10", "10to50", "50to200", "gt200", "once"] as const;
const SERVICES = ["city", "intercity", "international", "moving"] as const;
const LANGS = ["fr", "it", "en"] as const;

const KIND_FR: Record<(typeof KINDS)[number], string> = {
  company: "Entreprise",
  shop: "Boutique / commerce",
  ecommerce: "E-commerce / vente en ligne",
  moving: "Déménagement",
  other: "Autre",
};
const VOLUME_FR: Record<(typeof VOLUMES)[number], string> = {
  lt10: "Moins de 10 envois par mois",
  "10to50": "10 à 50 envois par mois",
  "50to200": "50 à 200 envois par mois",
  gt200: "Plus de 200 envois par mois",
  once: "Une seule fois",
};
const SERVICE_FR: Record<(typeof SERVICES)[number], string> = {
  city: "En ville",
  intercity: "Entre deux villes",
  international: "Vers un autre pays",
  moving: "Déménagement",
};

const DEFAULT_TO = "mactravail23@gmail.com";

/** Messages d'erreur dans la langue du formulaire. */
function msg(lang: (typeof LANGS)[number], fr: string, it: string, en: string) {
  return lang === "it" ? it : lang === "en" ? en : fr;
}

function pick<T extends string>(list: readonly T[], value: unknown): T | null {
  return (list as readonly string[]).includes(String(value)) ? (value as T) : null;
}

function clean(value: FormDataEntryValue | null, max: number): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

export async function submitBusinessRequest(
  _prev: BusinessRequestState,
  formData: FormData,
): Promise<BusinessRequestState> {
  const lang = pick(LANGS, formData.get("lang")) ?? "fr";
  const m = (fr: string, it: string, en: string) => ({ ok: false as const, error: msg(lang, fr, it, en) });

  // Champ piège : un robot le remplit, une personne ne le voit pas. On fait comme si tout allait bien.
  if (clean(formData.get("website"), 200)) return { ok: true };

  const kind = pick(KINDS, formData.get("kind"));
  const fullName = clean(formData.get("full_name"), 120);
  const company = clean(formData.get("company"), 160) || null;
  const email = clean(formData.get("email"), 200).toLowerCase();
  const phone = clean(formData.get("phone"), 40) || null;
  const city = clean(formData.get("city"), 120) || null;
  const volume = pick(VOLUMES, formData.get("volume"));
  const services = formData
    .getAll("services")
    .map((s) => pick(SERVICES, s))
    .filter((s): s is (typeof SERVICES)[number] => s !== null);
  const message = clean(formData.get("message"), 4000);

  if (!kind) return m("Choisissez votre activité.", "Scegli la tua attività.", "Choose your type of business.");
  if (fullName.length < 2) return m("Indiquez votre nom.", "Indica il tuo nome.", "Enter your name.");
  if (/[<>]/.test(fullName + (company ?? "") + (city ?? "")))
    return m("Les caractères < et > ne sont pas acceptés.", "I caratteri < e > non sono accettati.", "The characters < and > are not allowed.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return m("Adresse e-mail invalide.", "Indirizzo e-mail non valido.", "Invalid e-mail address.");
  if (message.length < 10)
    return m("Décrivez votre besoin en quelques mots.", "Descrivi la tua esigenza in poche parole.", "Describe what you need in a few words.");

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return m("Service indisponible pour le moment.", "Servizio non disponibile al momento.", "Service unavailable right now.");

  const db = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Empreinte de l'IP, salée avec un secret du serveur : jamais l'adresse elle-même.
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256")
    .update(`${ip}|${process.env.SUPABASE_SERVICE_ROLE_KEY.slice(-16)}`)
    .digest("hex")
    .slice(0, 32);

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await db
    .from("logistic_business_requests")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if ((count ?? 0) >= 3)
    return m(
      "Vous avez déjà envoyé plusieurs demandes. Réessayez dans une heure.",
      "Hai già inviato diverse richieste. Riprova tra un'ora.",
      "You have already sent several requests. Please try again in an hour.",
    );

  const { data: row, error } = await db
    .from("logistic_business_requests")
    .insert({ kind, full_name: fullName, company, email, phone, city, volume, services, message, lang, ip_hash: ipHash })
    .select("id")
    .single();
  if (error || !row) {
    console.error("[business-request]", error?.message);
    return m(
      "L'envoi a échoué. Réessayez ou écrivez-nous par e-mail.",
      "Invio non riuscito. Riprova o scrivici via e-mail.",
      "Sending failed. Please try again or e-mail us.",
    );
  }

  // E-mail à Jalofa. Un échec ici ne fait pas échouer la demande : elle est déjà enregistrée.
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const lines = [
      `Nouvelle demande pro depuis jalofa.com/moov/entreprises`,
      ``,
      `Activité : ${KIND_FR[kind]}`,
      `Nom : ${fullName}`,
      company ? `Entreprise : ${company}` : null,
      `E-mail : ${email}`,
      phone ? `Téléphone : ${phone}` : null,
      city ? `Ville / pays : ${city}` : null,
      volume ? `Volume : ${VOLUME_FR[volume]}` : null,
      services.length ? `Besoins : ${services.map((s) => SERVICE_FR[s]).join(", ")}` : null,
      `Langue : ${lang.toUpperCase()}`,
      ``,
      `Message :`,
      message,
      ``,
      `Répondez directement à cet e-mail pour écrire à ${fullName}.`,
      `Toutes les demandes : https://jalofa.com/admin/logistic/demandes-pros`,
    ].filter((l) => l !== null);
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.MOOV_CONTACT_FROM || "Jalofa Moov <onboarding@resend.dev>",
          to: [process.env.MOOV_CONTACT_EMAIL || DEFAULT_TO],
          reply_to: email,
          subject: `Demande pro : ${company || fullName} (${KIND_FR[kind]})`,
          text: lines.join("\n"),
        }),
      });
      if (res.ok) {
        await db.from("logistic_business_requests").update({ email_sent: true }).eq("id", (row as { id: string }).id);
      } else {
        console.error("[business-request] resend", res.status, await res.text());
      }
    } catch (e) {
      console.error("[business-request] resend", e);
    }
  }

  return { ok: true };
}
