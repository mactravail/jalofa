"use client";

import { useActionState, useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";

import Link from "@/components/i18n/link";
import { MetaEvent } from "@/components/meta-pixel";
import { useLocale } from "@/components/i18n/locale-provider";
import { pickText } from "@/lib/i18n/pick";
import { submitBusinessRequest, type BusinessRequestState } from "@/lib/actions/business-request";

const field =
  "h-12 w-full rounded-xl border border-[#f3eee4]/15 bg-[#141414] px-4 text-[15px] text-[#f3eee4] outline-none transition-colors placeholder:text-[#f3eee4]/35 focus:border-[#ff7d00]";
const label = "mb-2 block text-[14px] text-[#f3eee4]/80";
const chip =
  "cursor-pointer rounded-full border px-4 py-2 text-[14px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#ff7d00]";

/** Formulaire « Beaucoup d'envois ? » : la demande arrive par e-mail à Jalofa. */
export function BusinessForm({ initialKind }: { initialKind?: string }) {
  const locale = useLocale();
  const t = pickText(locale);
  const [state, action, pending] = useActionState<BusinessRequestState, FormData>(submitBusinessRequest, null);
  const [, startTransition] = useTransition();
  const [kind, setKind] = useState(initialKind ?? "");
  const [services, setServices] = useState<string[]>(initialKind === "moving" ? ["moving"] : []);

  const kinds = [
    { value: "company", label: t("Entreprise", "Azienda", "Company") },
    { value: "shop", label: t("Boutique, commerce", "Negozio", "Shop, retailer") },
    { value: "ecommerce", label: t("E-commerce", "E-commerce", "E-commerce") },
    { value: "moving", label: t("Déménagement", "Trasloco", "Moving") },
    { value: "other", label: t("Autre", "Altro", "Other") },
  ];
  const volumes = [
    { value: "once", label: t("Une seule fois", "Una sola volta", "Just once") },
    { value: "lt10", label: t("Moins de 10 par mois", "Meno di 10 al mese", "Fewer than 10 a month") },
    { value: "10to50", label: t("10 à 50 par mois", "Da 10 a 50 al mese", "10 to 50 a month") },
    { value: "50to200", label: t("50 à 200 par mois", "Da 50 a 200 al mese", "50 to 200 a month") },
    { value: "gt200", label: t("Plus de 200 par mois", "Più di 200 al mese", "More than 200 a month") },
  ];
  const serviceOptions = [
    { value: "city", label: t("En ville", "In città", "In town") },
    { value: "intercity", label: t("Entre deux villes", "Tra due città", "Between cities") },
    { value: "international", label: t("Vers un autre pays", "Verso un altro paese", "To another country") },
    { value: "moving", label: t("Déménagement", "Trasloco", "Moving") },
  ];

  if (state?.ok) {
    return (
      <div className="rounded-3xl border border-[#f3eee4]/10 bg-[#1b1b1b] p-8 sm:p-12">
        <MetaEvent name="Lead" params={{ content_name: "demande_pro" }} />
        <span className="grid size-12 place-items-center rounded-full bg-[#ff7d00] text-[#000000]">
          <Check aria-hidden className="size-6" strokeWidth={2.5} />
        </span>
        <h2 className="mt-6 text-3xl font-extrabold tracking-[-0.02em]">
          {t("Message envoyé", "Messaggio inviato", "Message sent")}
        </h2>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-[#f3eee4]/75">
          {t(
            "Merci. L'équipe Jalofa Moov vous répond par e-mail dans les meilleurs délais.",
            "Grazie. Il team Jalofa Moov ti risponde via e-mail il prima possibile.",
            "Thank you. The Jalofa Moov team will reply by e-mail as soon as possible.",
          )}
        </p>
        <Link
          href="/moov"
          className="mt-8 inline-flex rounded-full bg-[#e2dcce] px-6 py-3 text-[15px] font-semibold text-[#000000] hover:opacity-85"
        >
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
      className="space-y-8 rounded-3xl border border-[#f3eee4]/10 bg-[#1b1b1b] p-6 sm:p-10">
      <input type="hidden" name="lang" value={locale} />
      {/* Champ piège pour les robots : invisible pour une personne. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <fieldset>
        <legend className={label}>{t("Votre activité", "La tua attività", "Your business")} *</legend>
        <div className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <label
              key={k.value}
              className={`${chip} ${kind === k.value ? "border-[#ff7d00] bg-[#ff7d00] text-[#000000]" : "border-[#f3eee4]/20 text-[#f3eee4]/85 hover:border-[#f3eee4]/50"}`}
            >
              <input
                type="radio"
                name="kind"
                value={k.value}
                checked={kind === k.value}
                onChange={() => setKind(k.value)}
                required
                className="sr-only"
              />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="bf-name" className={label}>{t("Nom et prénom", "Nome e cognome", "Full name")} *</label>
          <input id="bf-name" name="full_name" required minLength={2} maxLength={120} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="bf-company" className={label}>{t("Entreprise ou boutique", "Azienda o negozio", "Company or shop")}</label>
          <input id="bf-company" name="company" maxLength={160} autoComplete="organization" className={field} />
        </div>
        <div>
          <label htmlFor="bf-email" className={label}>E-mail *</label>
          <input id="bf-email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor="bf-phone" className={label}>{t("Téléphone ou WhatsApp", "Telefono o WhatsApp", "Phone or WhatsApp")}</label>
          <input id="bf-phone" name="phone" type="tel" maxLength={40} autoComplete="tel" inputMode="tel" className={field} />
        </div>
        <div>
          <label htmlFor="bf-city" className={label}>{t("Ville et pays", "Città e paese", "City and country")}</label>
          <input id="bf-city" name="city" maxLength={120} placeholder={t("Dakar, Sénégal", "Milano, Italia", "Paris, France")} className={field} />
        </div>
        <div>
          <label htmlFor="bf-volume" className={label}>{t("Combien d'envois ?", "Quante spedizioni?", "How many parcels?")}</label>
          <select id="bf-volume" name="volume" defaultValue="" className={`${field} appearance-none`}>
            <option value="">{t("Choisir", "Scegli", "Choose")}</option>
            {volumes.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className={label}>{t("Vos besoins", "Di cosa hai bisogno", "What you need")}</legend>
        <div className="flex flex-wrap gap-2">
          {serviceOptions.map((s) => {
            const on = services.includes(s.value);
            return (
              <label
                key={s.value}
                className={`${chip} ${on ? "border-[#ff7d00] text-[#ff7d00]" : "border-[#f3eee4]/20 text-[#f3eee4]/85 hover:border-[#f3eee4]/50"}`}
              >
                <input
                  type="checkbox"
                  name="services"
                  value={s.value}
                  checked={on}
                  onChange={() => setServices((v) => (on ? v.filter((x) => x !== s.value) : [...v, s.value]))}
                  className="sr-only"
                />
                {on && <Check aria-hidden className="-ml-1 mr-1.5 inline size-4" strokeWidth={2.5} />}
                {s.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="bf-message" className={label}>{t("Votre message", "Il tuo messaggio", "Your message")} *</label>
        <textarea
          id="bf-message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={6}
          placeholder={
            kind === "moving"
              ? t(
                  "Ce qu'il faut déplacer, l'étage et l'ascenseur, d'où à où, le jour souhaité…",
                  "Cosa c'è da spostare, piano e ascensore, da dove a dove, il giorno che preferisci…",
                  "What needs moving, floor and lift, from where to where, the day you want…",
                )
              : t(
                  "Ce que vous envoyez, d'où à où, à quelle fréquence…",
                  "Cosa spedisci, da dove a dove, con quale frequenza…",
                  "What you send, from where to where, how often…",
                )
          }
          className={`${field} h-auto resize-y py-3 leading-relaxed`}
        />
      </div>

      {state && !state.ok && (
        <p role="alert" className="rounded-xl border border-[#ff7d00]/40 bg-[#ff7d00]/10 px-4 py-3 text-[14px] text-[#f3eee4]">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] leading-relaxed text-[#f3eee4]/50">
          {t("Vos données servent seulement à vous répondre.", "I tuoi dati servono solo a risponderti.", "Your details are only used to reply to you.")}{" "}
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
          {t("Envoyer", "Invia", "Send")}
        </button>
      </div>
    </form>
  );
}
