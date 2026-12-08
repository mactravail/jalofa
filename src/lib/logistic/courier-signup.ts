"use server";

import { revalidatePath } from "next/cache";

import { pickText } from "@/lib/i18n/pick";
import { getLocale } from "@/lib/i18n/server";
import {
  MOOV_COURIER_TERMS_VERSION,
  MOOV_VEHICLES,
  normalizeMoovPhone,
} from "@/lib/logistic/countries";
import { passwordIssue } from "@/lib/password";
import { isSupabaseConfigured } from "@/lib/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Inscription « porter des colis » depuis jalofa.com (demande du propriétaire,
 * 28/11/2026). Même résultat qu'une inscription livreur dans l'app (compte
 * client + demande livreur « en attente », validée par Jalofa), avec une
 * différence : la personne ajoute tout de suite la photo recto et verso de sa
 * pièce d'identité, au lieu de l'envoyer par e-mail, et un selfie où elle tient
 * cette pièce (demande du propriétaire, 01/12/2026), pour que Jalofa vérifie
 * que la pièce est bien la sienne.
 *
 *  - Pas connectée : compte créé avec les métadonnées `logistic_role = courier`
 *    (le déclencheur `logistic_on_profile_created` crée la fiche livreur).
 *  - Déjà connectée (compte du site ou de l'app) : `logistic_request_courier`,
 *    comme « Porter des colis » dans l'app.
 *
 * Les photos vont dans le bucket privé `logistic-id-cards`, sous `<uid>/`, avec
 * la clé de service (une personne qui doit confirmer son e-mail n'a pas encore
 * de session). L'admin les voit sur la fiche du livreur, puis coche
 * « documents reçus » comme avant : rien n'est validé automatiquement.
 */

export type CourierSignupState =
  | { ok: true; confirmEmail: boolean }
  | { ok: false; error: string; needLogin?: boolean }
  | null;

const BUCKET = "logistic-id-cards";
/** Limite du bucket (8 Mo) ; le navigateur réduit les photos bien avant. */
const MAX_ID_BYTES = 8 * 1024 * 1024;
const ID_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
};

function text(formData: FormData, name: string, max = 200): string {
  return String(formData.get(name) ?? "").trim().slice(0, max);
}

function toFile(value: FormDataEntryValue | null): File | null {
  return value instanceof File && value.size > 0 ? value : null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ids(formData: FormData, name: string): string[] {
  return [...new Set(formData.getAll(name).map(String).filter((v) => UUID.test(v)))].slice(0, 60);
}

export async function submitCourierSignup(
  _prev: CourierSignupState,
  formData: FormData,
): Promise<CourierSignupState> {
  const locale = await getLocale();
  const t = pickText(locale);
  const fail = (fr: string, itText: string, en: string): CourierSignupState => ({
    ok: false,
    error: t(fr, itText, en),
  });

  // Piège à robots (champ invisible pour un humain).
  if (text(formData, "robot_check") !== "") return fail("Accès refusé.", "Accesso negato.", "Access denied.");
  if (!isSupabaseConfigured()) {
    return fail("Le site n'est pas encore relié à la base.", "Il sito non è ancora collegato al database.", "The site is not connected to the database yet.");
  }

  // ------------------------------------------------------------ 1. contrôles
  const fullName = text(formData, "full_name", 80);
  const country = text(formData, "country", 2).toUpperCase();
  const phone = normalizeMoovPhone(text(formData, "phone", 40), country);
  const vehicle = text(formData, "vehicle", 20);
  const pickup = ids(formData, "pickup");
  const dropoff = ids(formData, "dropoff");
  const referral = text(formData, "referral_code", 40).toUpperCase();
  const front = toFile(formData.get("id_front"));
  const back = toFile(formData.get("id_back"));
  const selfie = toFile(formData.get("id_selfie"));

  if (fullName.length < 2) return fail("Écrivez votre prénom et votre nom.", "Scrivi nome e cognome.", "Enter your first and last name.");
  if (/[<>\u0000-\u001f]/.test(fullName)) {
    return fail("Le nom contient des caractères non autorisés.", "Il nome contiene caratteri non ammessi.", "The name contains characters that are not allowed.");
  }
  if (!/^\+[0-9]{8,15}$/.test(phone)) {
    return fail("Numéro de téléphone invalide.", "Numero di telefono non valido.", "Invalid phone number.");
  }
  if (!MOOV_VEHICLES.some((v) => v.value === vehicle)) {
    return fail("Choisissez votre moyen de transport.", "Scegli il tuo mezzo di trasporto.", "Choose your means of transport.");
  }
  if (pickup.length === 0 || dropoff.length === 0) {
    return fail(
      "Choisissez au moins un lieu de départ et un lieu d'arrivée.",
      "Scegli almeno un luogo di partenza e uno di arrivo.",
      "Choose at least one departure place and one arrival place.",
    );
  }
  if (!front || !back) {
    return fail(
      "Ajoutez la photo du recto et du verso de votre pièce d'identité.",
      "Aggiungi la foto del fronte e del retro del tuo documento d'identità.",
      "Add a photo of the front and back of your ID.",
    );
  }
  if (!selfie) {
    return fail(
      "Ajoutez un selfie où vous tenez votre pièce d'identité.",
      "Aggiungi un selfie in cui tieni in mano il tuo documento d'identità.",
      "Add a selfie of you holding your ID.",
    );
  }
  for (const f of [front, back, selfie]) {
    if (!ID_TYPES[f.type]) {
      return fail("Envoyez des photos (JPEG, PNG ou WebP).", "Invia delle foto (JPEG, PNG o WebP).", "Send photos (JPEG, PNG or WebP).");
    }
    if (f.size > MAX_ID_BYTES) {
      return fail("Chaque photo doit faire moins de 8 Mo.", "Ogni foto deve pesare meno di 8 MB.", "Each photo must be under 8 MB.");
    }
  }
  if (formData.get("accept_terms") !== "true") {
    return fail(
      "Acceptez les Conditions d'utilisation et les Termes livreur.",
      "Accetta le Condizioni d'uso e i Termini per i corrieri.",
      "Accept the Terms of use and the Courier terms.",
    );
  }
  if (formData.get("adult") !== "true") {
    return fail(
      "Il faut avoir 18 ans ou plus pour porter des colis.",
      "Per portare pacchi devi avere almeno 18 anni.",
      "You must be 18 or over to carry parcels.",
    );
  }

  const supabase = await createClient();

  // Pays et lieux : ceux de la base, actifs (le serveur les revérifie aussi).
  const [{ data: cities }, { data: zones }] = await Promise.all([
    supabase.from("logistic_cities").select("id").eq("country_code", country).eq("is_active", true).limit(1),
    supabase.from("logistic_zones").select("id").eq("is_active", true).in("id", [...pickup, ...dropoff]),
  ]);
  if (!cities?.length) return fail("Indiquez le pays où vous vivez.", "Indica il paese in cui vivi.", "Enter the country you live in.");
  const active = new Set(((zones ?? []) as { id: string }[]).map((z) => z.id));
  if (!pickup.some((id) => active.has(id)) || !dropoff.some((id) => active.has(id))) {
    return fail(
      "Choisissez au moins un lieu de départ et un lieu d'arrivée.",
      "Scegli almeno un luogo di partenza e uno di arrivo.",
      "Choose at least one departure place and one arrival place.",
    );
  }

  // ------------------------------------------- 2. compte et demande livreur
  const {
    data: { user: current },
  } = await supabase.auth.getUser();
  let uid: string;
  let confirmEmail = false;

  if (current && !current.is_anonymous) {
    // Les types générés du site ne connaissent pas les fonctions de l'app.
    const untyped = supabase as unknown as {
      rpc: (f: string, args: Record<string, unknown>) => PromiseLike<{ error: { message: string } | null }>;
    };
    const { error } = await untyped.rpc("logistic_request_courier", {
      p_full_name: fullName,
      p_phone: phone,
      p_country_code: country,
      p_vehicle: vehicle,
      p_pickup: pickup,
      p_dropoff: dropoff,
      p_terms_version: MOOV_COURIER_TERMS_VERSION,
      p_payment_zone: null,
    });
    if (error) return { ok: false, error: error.message };
    uid = current.id;
  } else {
    const email = text(formData, "email", 200);
    const password = String(formData.get("password") ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("E-mail invalide.", "Email non valida.", "Invalid email.");
    const weak = passwordIssue(password);
    if (weak) return { ok: false, error: weak };
    const accountExists: CourierSignupState = {
      ok: false,
      needLogin: true,
      error: t(
        "Un compte existe déjà avec cet e-mail. Connectez-vous, puis revenez sur cette page.",
        "Esiste già un account con questa email. Accedi e poi torna su questa pagina.",
        "An account already exists with this email. Sign in, then come back to this page.",
      ),
    };

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          role: "client",
          logistic_role: "courier",
          vehicle,
          pickup_zone_ids: pickup,
          dropoff_zone_ids: dropoff,
          terms_version: MOOV_COURIER_TERMS_VERSION,
          country_code: country,
          lang: locale,
          ...(referral ? { referral_code: referral } : {}),
        },
      },
    });
    if (error) {
      if (error.code === "weak_password") {
        return fail(
          "Mot de passe trop faible : 8 caractères minimum, avec une majuscule, une minuscule, un chiffre et un caractère spécial.",
          "Password troppo debole: almeno 8 caratteri, con una maiuscola, una minuscola, un numero e un carattere speciale.",
          "Password too weak: at least 8 characters, with an uppercase letter, a lowercase letter, a number and a special character.",
        );
      }
      if (error.code === "user_already_exists" || error.code === "email_exists") {
        return accountExists;
      }
      return fail(
        "Le compte n'a pas pu être créé. Vérifiez vos informations et réessayez.",
        "Impossibile creare l'account. Controlla i tuoi dati e riprova.",
        "The account could not be created. Check your details and try again.",
      );
    }
    // E-mail déjà utilisé (confirmation activée) : Supabase ne crée rien.
    if (!data.user || (data.user.identities ?? []).length === 0) {
      return accountExists;
    }
    uid = data.user.id;
    confirmEmail = data.session == null;
  }

  // ------------------------------------------------- 3. pièce d'identité
  // La demande existe déjà : si l'envoi des photos échoue, la personne peut
  // encore les envoyer par e-mail (ce que disent les Termes livreur).
  try {
    const db = createAdminClient();
    const paths: string[] = [];
    for (const f of [front, back, selfie]) {
      const path = `${uid}/${crypto.randomUUID()}.${ID_TYPES[f.type]}`;
      const { error } = await db.storage.from(BUCKET).upload(path, f, { contentType: f.type, upsert: false });
      if (error) throw error;
      paths.push(path);
    }
    const { error } = await db
      .from("logistic_couriers")
      .update({ id_card_front_path: paths[0], id_card_back_path: paths[1], id_card_selfie_path: paths[2] })
      .eq("id", uid);
    if (error) throw error;
  } catch (err) {
    console.error("[moov courier signup] id card", err);
    return fail(
      "Votre demande est enregistrée, mais les photos de la pièce d'identité n'ont pas pu être envoyées. Envoyez-les à Jalofa par e-mail.",
      "La tua richiesta è registrata, ma le foto del documento non sono state inviate. Inviale a Jalofa via email.",
      "Your request is saved, but the ID photos could not be uploaded. Send them to Jalofa by email.",
    );
  }

  revalidatePath("/admin/logistic");
  revalidatePath("/admin/logistic/livreurs");
  return { ok: true, confirmEmail };
}
