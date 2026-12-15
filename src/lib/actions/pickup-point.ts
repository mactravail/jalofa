"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { moovCountry } from "@/lib/logistic/countries";
import {
  PICKUP_CAPACITIES,
  PICKUP_DAYS,
  PICKUP_PLACES,
  PICKUP_POINTS_OPEN,
  PICKUP_RULES,
  PICKUP_TERMS_VERSION,
} from "@/lib/logistic/pickup-points";
import { isSupabaseConfigured } from "@/lib/queries";

/**
 * Inscription « Devenir point de récupération » (jalofa.com/moov/point-de-recuperation,
 * 15/12/2026). Même principe que les demandes pros : la ligne est écrite avec la clé
 * de service dans `logistic_pickup_point_requests` (aucune policy), l'admin la voit
 * dans /admin/logistic/points-de-recuperation, puis un e-mail part à Jalofa si
 * RESEND_API_KEY est posée. Anti-abus : champ piège, 3 demandes par heure et par IP
 * (empreinte seulement).
 */
export type PickupPointState = { ok: true } | { ok: false; error: string } | null;

const LANGS = ["fr", "it", "en"] as const;
const DEFAULT_TO = "mactravail23@gmail.com";
const PLACE_FR = { home: "Maison", shop: "Boutique", workplace: "Lieu de travail", other: "Autre lieu" } as const;

function pick<T extends string>(list: readonly T[], value: unknown): T | null {
  return (list as readonly string[]).includes(String(value)) ? (value as T) : null;
}

function clean(value: FormDataEntryValue | null, max: number): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

export async function submitPickupPoint(_prev: PickupPointState, formData: FormData): Promise<PickupPointState> {
  const lang = pick(LANGS, formData.get("lang")) ?? "fr";
  const m = (fr: string, it: string, en: string) => ({
    ok: false as const,
    error: lang === "it" ? it : lang === "en" ? en : fr,
  });

  // Champ piège : un robot le remplit, une personne ne le voit pas.
  if (clean(formData.get("website"), 200)) return { ok: true };

  const placeType = pick(PICKUP_PLACES, formData.get("place_type"));
  const placeName = clean(formData.get("place_name"), 160) || null;
  const fullName = clean(formData.get("full_name"), 120);
  const phone = clean(formData.get("phone"), 40);
  const email = clean(formData.get("email"), 200).toLowerCase();
  const country = moovCountry(clean(formData.get("country"), 2))?.code ?? null;
  const city = clean(formData.get("city"), 120);
  const address = clean(formData.get("address"), 300);
  const capacity = pick(PICKUP_CAPACITIES, formData.get("capacity"));
  const chosenDays = formData.getAll("days").map(String);
  const days = PICKUP_DAYS.filter((d) => chosenDays.includes(d));
  const opensAt = clean(formData.get("opens_at"), 5);
  const closesAt = clean(formData.get("closes_at"), 5);
  const message = clean(formData.get("message"), 2000) || null;

  if (!placeType) return m("Choisissez le type de lieu.", "Scegli il tipo di luogo.", "Choose the type of place.");
  if (!country) return m("Choisissez votre pays.", "Scegli il tuo paese.", "Choose your country.");
  if (city.length < 2) return m("Indiquez votre ville.", "Indica la tua città.", "Enter your city.");
  if (address.length < 5)
    return m("Indiquez l'adresse du lieu.", "Indica l'indirizzo del luogo.", "Enter the address of the place.");
  if (days.length < PICKUP_RULES.minDaysPerWeek)
    return m(
      `Choisissez au moins ${PICKUP_RULES.minDaysPerWeek} jours par semaine.`,
      `Scegli almeno ${PICKUP_RULES.minDaysPerWeek} giorni a settimana.`,
      `Choose at least ${PICKUP_RULES.minDaysPerWeek} days a week.`,
    );
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  // Une fermeture après minuit (ex. 18:00 → 01:00) est acceptée.
  if (!time.test(opensAt) || !time.test(closesAt) || opensAt === closesAt)
    return m("Vérifiez vos horaires.", "Controlla gli orari.", "Check your opening hours.");
  if (!capacity)
    return m("Indiquez combien de colis vous pouvez garder.", "Indica quanti pacchi puoi tenere.", "Tell us how many parcels you can keep.");
  if (fullName.length < 2) return m("Indiquez votre nom.", "Indica il tuo nome.", "Enter your name.");
  if (phone.replace(/\D/g, "").length < 7)
    return m("Numéro de téléphone invalide.", "Numero di telefono non valido.", "Invalid phone number.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return m("Adresse e-mail invalide.", "Indirizzo e-mail non valido.", "Invalid e-mail address.");
  if (/[<>]/.test([fullName, placeName, phone, city, address].join("")))
    return m("Les caractères < et > ne sont pas acceptés.", "I caratteri < e > non sono accettati.", "The characters < and > are not allowed.");
  if (formData.get("adult") !== "on")
    return m("Il faut avoir 18 ans ou plus.", "Devi avere almeno 18 anni.", "You must be 18 or over.");
  if (formData.get("terms") !== "on")
    return m("Acceptez les conditions pour continuer.", "Accetta le condizioni per continuare.", "Accept the conditions to continue.");

  if (!PICKUP_POINTS_OPEN || !isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return m("Service indisponible pour le moment.", "Servizio non disponibile al momento.", "Service unavailable right now.");

  const db = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256")
    .update(`${ip}|${process.env.SUPABASE_SERVICE_ROLE_KEY.slice(-16)}`)
    .digest("hex")
    .slice(0, 32);

  const { count } = await db
    .from("logistic_pickup_point_requests")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
  if ((count ?? 0) >= 3)
    return m(
      "Vous avez déjà envoyé plusieurs demandes. Réessayez dans une heure.",
      "Hai già inviato diverse richieste. Riprova tra un'ora.",
      "You have already sent several requests. Please try again in an hour.",
    );

  const { data: row, error } = await db
    .from("logistic_pickup_point_requests")
    .insert({
      place_type: placeType,
      place_name: placeName,
      full_name: fullName,
      phone,
      email,
      country_code: country,
      city,
      address,
      capacity,
      days,
      opens_at: opensAt,
      closes_at: closesAt,
      message,
      lang,
      terms_version: PICKUP_TERMS_VERSION,
      ip_hash: ipHash,
    })
    .select("id")
    .single();
  if (error || !row) {
    console.error("[pickup-point]", error?.message);
    return m(
      "L'envoi a échoué. Réessayez dans un instant.",
      "Invio non riuscito. Riprova tra poco.",
      "Sending failed. Please try again in a moment.",
    );
  }

  // Un échec de l'e-mail ne fait pas échouer l'inscription : elle est déjà enregistrée.
  const key = process.env.RESEND_API_KEY;
  if (key) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.MOOV_CONTACT_FROM || "Jalofa Moov <onboarding@resend.dev>",
          to: [process.env.MOOV_CONTACT_EMAIL || DEFAULT_TO],
          reply_to: email,
          subject: `Point de récupération : ${city} (${PLACE_FR[placeType]})`,
          text: [
            `Nouvelle inscription « point de récupération »`,
            ``,
            `Lieu : ${PLACE_FR[placeType]}${placeName ? ` · ${placeName}` : ""}`,
            `Adresse : ${address}, ${city} (${country})`,
            `Horaires : ${days.length} jours par semaine, ${opensAt} – ${closesAt}`,
            `Nom : ${fullName}`,
            `Téléphone : ${phone}`,
            `E-mail : ${email}`,
            ...(message ? [``, message] : []),
            ``,
            `Toutes les inscriptions : https://jalofa.com/admin/logistic/points-de-recuperation`,
          ].join("\n"),
        }),
      });
      if (res.ok) {
        await db.from("logistic_pickup_point_requests").update({ email_sent: true }).eq("id", (row as { id: string }).id);
      } else {
        console.error("[pickup-point] resend", res.status, await res.text());
      }
    } catch (e) {
      console.error("[pickup-point] resend", e);
    }
  }

  return { ok: true };
}
