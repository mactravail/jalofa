"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";

import Link from "@/components/i18n/link";
import { useLocale } from "@/components/i18n/locale-provider";
import { submitPickupPoint, type PickupPointState } from "@/lib/actions/pickup-point";
import { pickText } from "@/lib/i18n/pick";
import { PICKUP_RULES, type PickupCapacity, type PickupDay, type PickupPlace } from "@/lib/logistic/pickup-points";

const field =
  "h-12 w-full rounded-xl border border-[#f3eee4]/15 bg-[#141414] px-4 text-[15px] text-[#f3eee4] outline-none transition-colors placeholder:text-[#f3eee4]/35 focus:border-[#ff7d00] [color-scheme:dark]";
const label = "mb-2 block text-[14px] text-[#f3eee4]/80";
const chip =
  "cursor-pointer rounded-full border px-4 py-2 text-[14px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#ff7d00]";
const chipOn = "border-[#ff7d00] bg-[#ff7d00] text-[#000000]";
const chipOff = "border-[#f3eee4]/20 text-[#f3eee4]/85 hover:border-[#f3eee4]/50";

/** Inscription « Devenir point de récupération ». */
export function PickupPointForm({ countries }: { countries: { code: string; name: string }[] }) {
  const locale = useLocale();
  const t = pickText(locale);
  const [state, action, pending] = useActionState<PickupPointState, FormData>(submitPickupPoint, null);
  const [, startTransition] = useTransition();
  const [place, setPlace] = useState<PickupPlace | "">("");
  const [days, setDays] = useState<PickupDay[]>(["mon", "tue", "wed", "thu", "fri"]);
  const doneRef = useRef<HTMLDivElement>(null);

  // Le message remplace un long formulaire : on le ramène à l'écran.
  useEffect(() => {
    if (state?.ok) doneRef.current?.focus();
  }, [state]);

  const places: { value: PickupPlace; label: string }[] = [
    { value: "home", label: t("Ma maison", "Casa mia", "My home") },
    { value: "shop", label: t("Ma boutique", "Il mio negozio", "My shop") },
    { value: "workplace", label: t("Mon lieu de travail", "Il mio luogo di lavoro", "My workplace") },
    { value: "other", label: t("Autre", "Altro", "Other") },
  ];
  const capacities: { value: PickupCapacity; label: string }[] = [
    { value: "lt10", label: t("Moins de 10", "Meno di 10", "Fewer than 10") },
    { value: "10to30", label: t("10 à 30", "Da 10 a 30", "10 to 30") },
    { value: "30to100", label: t("30 à 100", "Da 30 a 100", "30 to 100") },
    { value: "gt100", label: t("Plus de 100", "Più di 100", "More than 100") },
  ];
  const week: { value: PickupDay; label: string }[] = [
    { value: "mon", label: t("Lun", "Lun", "Mon") },
    { value: "tue", label: t("Mar", "Mar", "Tue") },
    { value: "wed", label: t("Mer", "Mer", "Wed") },
    { value: "thu", label: t("Jeu", "Gio", "Thu") },
    { value: "fri", label: t("Ven", "Ven", "Fri") },
    { value: "sat", label: t("Sam", "Sab", "Sat") },
    { value: "sun", label: t("Dim", "Dom", "Sun") },
  ];

  if (state?.ok) {
    return (
      <div ref={doneRef} tabIndex={-1} className="scroll-mt-28 rounded-3xl border border-[#f3eee4]/10 bg-[#1b1b1b] p-8 outline-none sm:p-12">
        <span className="grid size-12 place-items-center rounded-full bg-[#ff7d00] text-[#000000]">
          <Check aria-hidden className="size-6" strokeWidth={2.5} />
        </span>
        <h3 className="mt-6 text-3xl font-extrabold tracking-[-0.02em]">
          {t("Demande envoyée", "Richiesta inviata", "Request sent")}
        </h3>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-[#f3eee4]/75">
          {t(
            "Merci. Nous vous contactons pour vérifier votre lieu et votre pièce d'identité. Vous ne recevez aucun colis avant notre accord.",
            "Grazie. Ti contattiamo per verificare il luogo e il documento d'identità. Non ricevi pacchi prima del nostro via libera.",
            "Thank you. We will contact you to check your place and your ID. You will not receive any parcels before we approve you.",
          )}
        </p>
        <Link href="/moov" className="mt-8 inline-flex rounded-full bg-[#e2dcce] px-6 py-3 text-[15px] font-semibold text-[#000000] hover:opacity-85">
          {t("Retour à Jalofa Moov", "Torna a Jalofa Moov", "Back to Jalofa Moov")}
        </Link>
      </div>
    );
  }

  return (
    // onSubmit plutôt que action={…} : React viderait les champs même si le serveur renvoie une erreur.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-8 rounded-3xl border border-[#f3eee4]/10 bg-[#1b1b1b] p-6 sm:p-10"
    >
      <input type="hidden" name="lang" value={locale} />
      {/* Champ piège pour les robots : invisible pour une personne. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <fieldset>
        <legend className={label}>{t("Votre lieu", "Il tuo luogo", "Your place")} *</legend>
        <div className="flex flex-wrap gap-2">
          {places.map((p) => (
            <label key={p.value} className={`${chip} ${place === p.value ? chipOn : chipOff}`}>
              <input
                type="radio"
                name="place_type"
                value={p.value}
                checked={place === p.value}
                onChange={() => setPlace(p.value)}
                required
                className="sr-only"
              />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        {place !== "" && place !== "home" && (
          <div className="sm:col-span-2">
            <label htmlFor="pp-place" className={label}>{t("Nom du lieu", "Nome del luogo", "Name of the place")}</label>
            <input id="pp-place" name="place_name" maxLength={160} autoComplete="organization" className={field} />
          </div>
        )}
        <div>
          <label htmlFor="pp-country" className={label}>{t("Pays", "Paese", "Country")} *</label>
          <select id="pp-country" name="country" required defaultValue="" className={`${field} appearance-none`}>
            <option value="" disabled>{t("Choisir", "Scegli", "Choose")}</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pp-city" className={label}>{t("Ville", "Città", "City")} *</label>
          <input id="pp-city" name="city" required minLength={2} maxLength={120} autoComplete="address-level2" className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pp-address" className={label}>{t("Adresse et quartier", "Indirizzo e quartiere", "Address and district")} *</label>
          <input id="pp-address" name="address" required minLength={5} maxLength={300} autoComplete="street-address" className={field} />
        </div>
      </div>

      <fieldset>
        <legend className={label}>
          {t(
            `Jours d'ouverture (${PICKUP_RULES.minDaysPerWeek} au moins)`,
            `Giorni di apertura (almeno ${PICKUP_RULES.minDaysPerWeek})`,
            `Opening days (at least ${PICKUP_RULES.minDaysPerWeek})`,
          )}{" "}
          *
        </legend>
        <div className="flex flex-wrap gap-2">
          {week.map((d) => {
            const on = days.includes(d.value);
            return (
              <label key={d.value} className={`${chip} ${on ? chipOn : chipOff}`}>
                <input
                  type="checkbox"
                  name="days"
                  value={d.value}
                  checked={on}
                  onChange={() => setDays((v) => (on ? v.filter((x) => x !== d.value) : [...v, d.value]))}
                  className="sr-only"
                />
                {d.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid items-end gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="pp-open" className={label}>{t("Ouvre à", "Apre alle", "Opens at")} *</label>
          <input id="pp-open" name="opens_at" type="time" required defaultValue="09:00" className={field} />
        </div>
        <div>
          <label htmlFor="pp-close" className={label}>{t("Ferme à", "Chiude alle", "Closes at")} *</label>
          <input id="pp-close" name="closes_at" type="time" required defaultValue="19:00" className={field} />
        </div>
        <div>
          <label htmlFor="pp-capacity" className={label}>{t("Colis à la fois", "Pacchi insieme", "Parcels at once")} *</label>
          <select id="pp-capacity" name="capacity" required defaultValue="" className={`${field} appearance-none`}>
            <option value="" disabled>{t("Choisir", "Scegli", "Choose")}</option>
            {capacities.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="pp-name" className={label}>{t("Nom et prénom", "Nome e cognome", "Full name")} *</label>
          <input id="pp-name" name="full_name" required minLength={2} maxLength={120} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="pp-phone" className={label}>{t("Téléphone ou WhatsApp", "Telefono o WhatsApp", "Phone or WhatsApp")} *</label>
          <input id="pp-phone" name="phone" type="tel" required maxLength={40} autoComplete="tel" inputMode="tel" placeholder={t("+221 77…", "+39 333…", "+44 7…")} className={field} />
        </div>
        <div>
          <label htmlFor="pp-email" className={label}>E-mail *</label>
          <input id="pp-email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pp-message" className={label}>{t("Un mot sur votre lieu", "Due parole sul tuo luogo", "A word about your place")}</label>
          <textarea
            id="pp-message"
            name="message"
            maxLength={2000}
            rows={3}
            placeholder={t("Rez-de-chaussée, facile à trouver, place de parking…", "Piano terra, facile da trovare, parcheggio…", "Ground floor, easy to find, parking…")}
            className={`${field} h-auto resize-y py-3 leading-relaxed`}
          />
        </div>
      </div>

      <div className="space-y-4 text-[15px] leading-relaxed text-[#f3eee4]/85">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="adult" required className="mt-1 size-4 shrink-0 accent-[#ff7d00]" />
          {t("J'ai 18 ans ou plus.", "Ho almeno 18 anni.", "I am 18 or over.")}
        </label>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="terms" required className="mt-1 size-4 shrink-0 accent-[#ff7d00]" />
          <span>
            {t("J'accepte les ", "Accetto le ", "I accept the ")}
            <a href="#conditions" className="underline underline-offset-2 hover:text-[#ff7d00]">
              {t("conditions des points de récupération", "condizioni dei punti di ritiro", "pickup point conditions")}
            </a>
            .
          </span>
        </label>
      </div>

      {state && !state.ok && (
        <p role="alert" className="rounded-xl border border-[#ff7d00]/40 bg-[#ff7d00]/10 px-4 py-3 text-[14px] text-[#f3eee4]">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] leading-relaxed text-[#f3eee4]/60">
          {t("Vos données servent seulement à étudier votre demande.", "I tuoi dati servono solo a valutare la tua richiesta.", "Your details are only used to review your request.")}{" "}
          <Link href="/moov/confidentialite" className="underline underline-offset-2 hover:text-[#f3eee4]">
            {t("Confidentialité", "Privacy", "Privacy")}
          </Link>
        </p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#e2dcce] px-7 py-3 text-[15px] font-semibold text-[#000000] transition-opacity hover:opacity-85 disabled:opacity-60"
        >
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {t("Envoyer ma demande", "Invia la richiesta", "Send my request")}
        </button>
      </div>
    </form>
  );
}
