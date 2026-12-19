"use client";

import { useActionState, useMemo, useRef, useState, useTransition } from "react";
import { Camera, Check, Search, X } from "lucide-react";

import { PasswordField } from "@/components/auth/password-field";
import Link from "@/components/i18n/link";
import { MetaEvent } from "@/components/meta-pixel";
import { useLocale } from "@/components/i18n/locale-provider";
import { pickText } from "@/lib/i18n/pick";
import { resizeImage } from "@/lib/image";
import { checkPassword } from "@/lib/password";
import { MOOV_VEHICLES } from "@/lib/logistic/countries";
import { submitCourierSignup, type CourierSignupState } from "@/lib/logistic/courier-signup";

/** Un lieu de l'app : une ville entière ou un quartier (« Médina · Dakar »). */
export type Place = { id: string; label: string; country: string; cityWide: boolean; order: number };

const field =
  "h-12 w-full rounded-2xl border border-[#000000]/20 bg-[#f3eee4] px-4 text-[15px] text-[#000000] outline-none transition-colors placeholder:text-[#000000]/40 focus:border-[#000000]/60";

export function CourierSignupForm({
  countries,
  places,
  signedIn,
}: {
  countries: { code: string; name: string }[];
  places: Place[];
  signedIn: boolean;
}) {
  const locale = useLocale();
  const t = pickText(locale);

  const [state, formAction] = useActionState<CourierSignupState, FormData>(submitCourierSignup, null);
  const [pending, startTransition] = useTransition();

  // Pays proposé : l'Italie en italien, le Sénégal en français ; en anglais, à choisir.
  const defaultCountry = locale === "it" ? "IT" : locale === "fr" ? "SN" : "";
  const [country, setCountry] = useState(countries.find((c) => c.code === defaultCountry)?.code ?? "");
  const [vehicle, setVehicle] = useState("avion");
  const [pickup, setPickup] = useState<string[]>([]);
  const [dropoff, setDropoff] = useState<string[]>([]);
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [adult, setAdult] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  // Trois étapes (demande du propriétaire, 28/11/2026) : vous, vos trajets,
  // pièce d'identité. Un seul <form> : les étapes cachées gardent leurs champs.
  const [step, setStep] = useState(1);

  if (state?.ok) {
    return (
      <div className="mt-10 rounded-[24px] bg-[#000000] p-8 text-[#f3eee4] sm:p-10">
        <MetaEvent name="CompleteRegistration" params={{ content_name: "porter_des_colis" }} />
        <span className="grid size-12 place-items-center rounded-full bg-[#ff7d00] text-[#000000]">
          <Check aria-hidden className="size-6" strokeWidth={2.25} />
        </span>
        <h2 className="font-wordmark mt-6 text-3xl sm:text-4xl">{t("Demande envoyée", "Richiesta inviata", "Request sent")}</h2>
        <p className="mt-4 text-[17px] leading-relaxed text-[#f3eee4]/80">
          {t(
            "Jalofa vérifie votre pièce d'identité et vous répond bientôt.",
            "Jalofa verifica il tuo documento e ti risponde presto.",
            "Jalofa is checking your ID and will reply soon.",
          )}{" "}
          {state.confirmEmail
            ? t(
                "Confirmez d'abord votre e-mail avec le lien que nous venons de vous envoyer.",
                "Prima conferma la tua email con il link che ti abbiamo appena inviato.",
                "First confirm your email with the link we have just sent you.",
              )
            : ""}
        </p>
        <p className="mt-4 text-[17px] leading-relaxed text-[#f3eee4]/80">
          {t(
            "Ensuite, connectez-vous dans l'app Jalofa Moov avec le même e-mail pour publier vos voyages.",
            "Poi accedi all'app Jalofa Moov con la stessa email per pubblicare i tuoi viaggi.",
            "Then sign in to the Jalofa Moov app with the same email to post your trips.",
          )}
        </p>
        <Link
          href="/moov"
          className="mt-8 inline-flex rounded-full bg-[#e2dcce] px-6 py-3 text-[15px] font-medium text-[#000000]"
        >
          {t("Découvrir l'app", "Scopri l'app", "Discover the app")}
        </Link>
      </div>
    );
  }

  const error = localError ?? (state && !state.ok ? state.error : null);
  const steps = [
    t("Vous", "Tu", "You"),
    t("Vos trajets", "I tuoi tragitti", "Your routes"),
    t("Pièce d'identité", "Documento", "ID"),
  ];

  function goTo(n: number) {
    setLocalError(null);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // « Continuer » et « Envoyer » sont des boutons d'envoi : le navigateur
  // vérifie d'abord les champs obligatoires de l'étape 1 (nom, e-mail…).
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLocalError(null);
    if (step === 1) {
      if (!signedIn && !checkPassword(password).valid) {
        setLocalError(t("Choisissez un mot de passe qui respecte les règles.", "Scegli una password che rispetti le regole.", "Choose a password that follows the rules."));
        return;
      }
      goTo(2);
      return;
    }
    if (pickup.length === 0 || dropoff.length === 0) {
      setLocalError(t("Choisissez au moins un lieu de départ et un lieu d'arrivée.", "Scegli almeno un luogo di partenza e uno di arrivo.", "Choose at least one departure place and one arrival place."));
      if (step !== 2) setStep(2);
      return;
    }
    if (step === 2) {
      goTo(3);
      return;
    }
    if (!front || !back) {
      setLocalError(t("Ajoutez la photo du recto et du verso de votre pièce d'identité.", "Aggiungi la foto del fronte e del retro del tuo documento d'identità.", "Add a photo of the front and back of your ID."));
      return;
    }
    if (!selfie) {
      setLocalError(t("Ajoutez un selfie où vous tenez votre pièce d'identité.", "Aggiungi un selfie in cui tieni in mano il tuo documento d'identità.", "Add a selfie of you holding your ID."));
      return;
    }
    const fd = new FormData(e.currentTarget);
    fd.set("id_front", front);
    fd.set("id_back", back);
    fd.set("id_selfie", selfie);
    startTransition(() => formAction(fd));
  }

  return (
    <form onSubmit={onSubmit} className="mt-10">
      {/* Piège à robots : invisible pour un humain. */}
      <input type="text" name="robot_check" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {/* Étapes : trois arrêts sur un trajet, l'étape en cours en orange. */}
      <ol className="mb-10 flex items-start" aria-label={t("Étapes", "Passaggi", "Steps")}>
        {steps.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <li
              key={label}
              className="flex flex-1 flex-col items-start last:flex-none"
              aria-current={current ? "step" : undefined}
            >
              <div className="flex w-full items-center">
                <button
                  type="button"
                  disabled={!done}
                  onClick={() => goTo(n)}
                  className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors ${
                    current
                      ? "bg-[#ff7d00] text-[#000000]"
                      : done
                        ? "bg-[#000000] text-[#f3eee4]"
                        : "border border-[#000000]/25 text-[#000000]/50"
                  }`}
                >
                  {done ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : n}
                </button>
                {n < steps.length && (
                  <span
                    aria-hidden
                    className={`mx-2 h-0 flex-1 border-t-2 border-dashed ${done ? "border-[#000000]/60" : "border-[#000000]/20"}`}
                  />
                )}
              </div>
              <span className={`mt-2 text-xs sm:text-sm ${current ? "font-medium text-[#000000]" : "text-[#000000]/55"}`}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <div hidden={step !== 1} className="space-y-10">
        <Section title={t("Vous", "Tu", "You")}>
          <Labeled label={t("Prénom et nom", "Nome e cognome", "First and last name")}>
            <input name="full_name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
          </Labeled>
          <Labeled label={t("Pays où vous vivez", "Paese in cui vivi", "Country you live in")}>
            <select
              name="country"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className={`${field} appearance-none`}
            >
              <option value="" disabled>
                {t("Choisir", "Scegli", "Choose")}
              </option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </Labeled>
          <Labeled
            label={t("Téléphone", "Telefono", "Phone")}
            hint={t("Avec l'indicatif si vous le connaissez : +221 77…, +39 333…", "Con il prefisso se lo conosci: +39 333…, +221 77…", "With the country code if you know it: +44 7…, +221 77…, +39 333…")}
          >
            <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" className={field} />
          </Labeled>
          {!signedIn && (
            <>
              <Labeled label="Email" hint={t("Pour vous connecter ensuite dans l'app.", "Per accedere poi all'app.", "To sign in to the app afterwards.")}>
                <input name="email" type="email" required autoComplete="email" className={field} />
              </Labeled>
              <PasswordField
                value={password}
                onChange={setPassword}
                label={t("Mot de passe", "Password", "Password")}
                inputClassName="h-12 rounded-2xl border-[#000000]/20 bg-[#f3eee4] text-[15px]"
              />
              <Labeled label={t("Code de parrainage (facultatif)", "Codice invito (facoltativo)", "Referral code (optional)")}>
                <input name="referral_code" maxLength={40} autoComplete="off" className={`${field} uppercase`} />
              </Labeled>
            </>
          )}
        </Section>
      </div>

      <div hidden={step !== 2} className="space-y-10">
        <Section title={t("Votre transport", "Il tuo mezzo", "Your transport")}>
          <div className="flex flex-wrap gap-2">
            {MOOV_VEHICLES.map((v) => (
              <label
                key={v.value}
                className={`cursor-pointer rounded-full border px-5 py-2.5 text-[15px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#ff7d00] ${
                  vehicle === v.value
                    ? "border-[#000000] bg-[#000000] text-[#f3eee4]"
                    : "border-[#000000]/20 bg-[#f3eee4] text-[#000000]"
                }`}
              >
                <input
                  type="radio"
                  name="vehicle"
                  value={v.value}
                  checked={vehicle === v.value}
                  onChange={() => setVehicle(v.value)}
                  className="sr-only"
                />
                {t(v.fr, v.it, v.en)}
              </label>
            ))}
          </div>
        </Section>

        <Section
          title={t("Vos trajets", "I tuoi tragitti", "Your routes")}
          hint={t(
            "Villes ou quartiers. Vous recevez une demande seulement si son départ et son arrivée sont dans vos lieux. Modifiables plus tard dans l'app.",
            "Città o quartieri. Ricevi una richiesta solo se partenza e arrivo sono nei tuoi luoghi. Modificabili poi nell'app.",
            "Cities or neighbourhoods. You only receive a request if its departure and arrival are among your places. You can change them later in the app.",
          )}
        >
          <PlacePicker
            name="pickup"
            label={t("Où pouvez-vous prendre des colis ?", "Dove puoi prendere i pacchi?", "Where can you pick up parcels?")}
            places={places}
            country={country}
            selected={pickup}
            onChange={setPickup}
          />
          <PlacePicker
            name="dropoff"
            label={t("Où pouvez-vous les livrer ?", "Dove puoi consegnarli?", "Where can you deliver them?")}
            places={places}
            country={country}
            selected={dropoff}
            onChange={setDropoff}
          />
        </Section>
      </div>

      <div hidden={step !== 3} className="space-y-10">
        <Section
          title={t("Votre pièce d'identité", "Il tuo documento d'identità", "Your ID")}
          hint={t(
            "Carte d'identité ou passeport en cours de validité. Seule l'équipe Jalofa la voit.",
            "Carta d'identità o passaporto valido. Lo vede solo il team Jalofa.",
            "A valid ID card or passport. Only the Jalofa team sees it.",
          )}
        >
          <div className="grid grid-cols-2 gap-3">
            <IdPhoto label={t("Recto", "Fronte", "Front")} file={front} onChange={setFront} />
            <IdPhoto label={t("Verso", "Retro", "Back")} file={back} onChange={setBack} />
          </div>
        </Section>

        {/* Selfie avec la pièce (demande du propriétaire, 01/12/2026) : Jalofa
            vérifie que la pièce appartient bien à la personne. */}
        <Section
          title={t("Selfie avec votre pièce", "Selfie con il documento", "Selfie with your ID")}
          hint={t(
            "Tenez votre pièce à côté de votre visage. Visage et photo de la pièce bien visibles.",
            "Tieni il documento accanto al viso. Viso e foto del documento ben visibili.",
            "Hold your ID next to your face. Your face and the ID photo must be clearly visible.",
          )}
        >
          <div className="grid grid-cols-2 gap-3">
            <IdPhoto label="Selfie" file={selfie} onChange={setSelfie} capture="user" portrait />
          </div>
        </Section>

        <div className="space-y-4">
          <Check2
            name="accept_terms"
            checked={terms}
            onChange={setTerms}
            label={
              <>
                {t("J'accepte les ", "Accetto le ", "I accept the ")}
                <Link href="/moov/conditions" target="_blank" className="underline decoration-[#ff7d00] underline-offset-4">
                  {t("Conditions d'utilisation", "Condizioni d'uso", "Terms of use")}
                </Link>
                {t(" et les ", " e i ", " and the ")}
                <Link href="/moov/termes-livreur" target="_blank" className="underline decoration-[#ff7d00] underline-offset-4">
                  {t("Termes livreur", "Termini per i corrieri", "Courier terms")}
                </Link>
              </>
            }
          />
          <Check2 name="adult" checked={adult} onChange={setAdult} label={t("J'ai 18 ans ou plus", "Ho almeno 18 anni", "I am 18 or over")} />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-8 rounded-2xl border border-[#b3261e]/30 bg-[#b3261e]/10 px-4 py-3 text-[15px] text-[#8c1d18]">
          {error}
          {state && !state.ok && state.needLogin && (
            <>
              {" "}
              <Link href="/connexion?redirect=/moov/porter-des-colis" className="font-medium underline underline-offset-4">
                {t("Se connecter", "Accedi", "Sign in")}
              </Link>
            </>
          )}
        </p>
      )}

      <div className="mt-10 flex gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="h-12 rounded-xl border border-[#000000]/30 px-6 text-base font-medium text-[#000000] transition-colors hover:border-[#000000]"
          >
            {t("Retour", "Indietro", "Back")}
          </button>
        )}
        <button
          type="submit"
          disabled={pending || (step === 3 && (!terms || !adult))}
          className="flex h-12 flex-1 items-center justify-center rounded-xl bg-[#000000] px-10 text-base sm:flex-none font-medium text-[#f3eee4] transition-opacity disabled:opacity-40"
        >
          {step < 3
            ? t("Continuer", "Continua", "Continue")
            : pending
              ? t("Envoi…", "Invio…", "Sending…")
              : t("Envoyer ma demande", "Invia la mia richiesta", "Send my request")}
        </button>
      </div>
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="font-wordmark text-2xl sm:text-3xl">{title}</legend>
      {hint && <p className="-mt-2 text-sm leading-relaxed text-[#000000]/60">{hint}</p>}
      {children}
    </fieldset>
  );
}

function Labeled({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="block text-xs text-[#000000]/55">{hint}</span>}
    </label>
  );
}

function Check2({
  name,
  checked,
  onChange,
  label,
}: {
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  label: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-snug">
      <input
        type="checkbox"
        name={name}
        value="true"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 accent-[#000000] [color-scheme:light]"
      />
      <span>{label}</span>
    </label>
  );
}

/**
 * Choix de plusieurs lieux : on tape une ville ou un quartier, on touche une
 * suggestion, elle s'ajoute en pastille. Sans recherche, les villes du pays
 * choisi sont proposées d'abord.
 */
function PlacePicker({
  name,
  label,
  places,
  country,
  selected,
  onChange,
}: {
  name: string;
  label: string;
  places: Place[];
  country: string;
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const t = pickText(useLocale());
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);

  const suggestions = useMemo(() => {
    const q = normalize(query);
    const free = places.filter((p) => !selected.includes(p.id));
    const list = q
      ? free.filter((p) => normalize(p.label).includes(q))
      : free.filter((p) => p.cityWide).sort((a, b) => Number(b.country === country) - Number(a.country === country));
    return list.slice(0, 8);
  }, [query, places, selected, country]);

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium">{label}</span>
      {selected.map((id) => (
        <input key={id} type="hidden" name={name} value={id} />
      ))}
      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {selected.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange(selected.filter((s) => s !== id))}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#000000] py-1.5 pr-2.5 pl-3.5 text-sm text-[#f3eee4]"
              >
                {byId.get(id)?.label ?? "?"}
                <X aria-label={t("Retirer", "Rimuovi", "Remove")} className="size-3.5 opacity-70" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#000000]/45" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={t("Chercher une ville ou un quartier", "Cerca una città o un quartiere", "Search for a city or neighbourhood")}
          className={`${field} pl-11`}
        />
        {open && suggestions.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-72 overflow-auto rounded-2xl border border-[#000000]/15 bg-[#f3eee4] py-1.5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.5)]">
            {suggestions.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange([...selected, p.id]);
                    setQuery("");
                    setOpen(false);
                  }}
                  className="block w-full px-4 py-2.5 text-left text-[15px] hover:bg-[#e2dcce]"
                >
                  {p.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function normalize(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Une face de la pièce (ou le selfie) : photo prise ou choisie, réduite dans le navigateur. */
function IdPhoto({
  label,
  file,
  onChange,
  capture,
  portrait = false,
}: {
  label: string;
  file: File | null;
  onChange: (f: File | null) => void;
  /** « user » : sur téléphone, ouvre directement la caméra avant (selfie). */
  capture?: "user" | "environment";
  portrait?: boolean;
}) {
  const t = pickText(useLocale());
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className={`relative grid ${portrait ? "aspect-[3/4]" : "aspect-[3/2]"} w-full place-items-center overflow-hidden rounded-2xl border border-dashed border-[#000000]/30 bg-[#f3eee4] text-[#000000]/70 transition-colors hover:border-[#000000]/60`}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={label} className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 text-sm">
            <Camera aria-hidden className="size-6 text-[#ff7d00]" strokeWidth={1.75} />
            {busy ? t("Patientez…", "Attendi…", "Please wait…") : t("Ajouter la photo", "Aggiungi la foto", "Add the photo")}
          </span>
        )}
      </button>
      <p className="mt-1.5 text-center text-sm font-medium">
        {label}
        {file && (
          <button type="button" onClick={() => onChange(null)} className="ml-2 text-xs text-[#000000]/55 underline">
            {t("Changer", "Cambia", "Change")}
          </button>
        )}
      </p>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        capture={capture}
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          onChange(await resizeImage(f));
          setBusy(false);
        }}
      />
    </div>
  );
}
