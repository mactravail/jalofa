import type { Metadata } from "next";

import Link from "@/components/i18n/link";
import { getLocale } from "@/lib/i18n/server";
import { pickText } from "@/lib/i18n/pick";
import { getMoovConfig, moovPageTitle, type MoovPageSlug } from "@/lib/logistic/public-content";

// Page de l'app mobile Jalofa Moov. Les textes légaux sous /moov/… sont lus en
// direct dans la base de l'app (src/lib/logistic/public-content.ts).
//
// Refonte du 29/11/2026 (propriétaire : « trop IA, texte court, l'essentiel,
// élégant, professionnel ») : mise en page éditoriale, typographie seule.
// Aucune icône, carte, étiquette ni reçu. Deux blocs : la promesse (sur la
// photo), envoyer / porter côte à côte. Serif (Cormorant) pour les titres,
// sans fine pour le reste, filets fins, beaucoup de blanc.
// 29/11/2026 : fond noir charbon #141414, textes crème #F3EEE4, bouton sable,
// orange #ff7d00 rare ; photo en tête ; pas d'italique ; exemple chiffré retiré.

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await getLocale());
  return {
    title: "Jalofa Moov",
    description: t(
      "Envoyez un colis avec quelqu'un qui part déjà. Ou portez un colis et gagnez de l'argent.",
      "Spedisci un pacco con chi parte già. Oppure porta un pacco e guadagna.",
      "Send a parcel with someone who is already leaving. Or carry a parcel and earn money.",
    ),
  };
}

const SUPPORT_EMAIL = "mactravail23@gmail.com";

export default async function MoovPage() {
  const locale = await getLocale();
  const t = pickText(locale);
  const config = await getMoovConfig();

  // 08/12/2026 (propriétaire : « explique c'est quoi Jalofa Moov et comment elle
  // fonctionne ») : présentation, étapes complètes, ce qui protège le client.
  const intro = [
    t(
      "Jalofa Moov met en relation ceux qui ont un colis à envoyer et ceux qui font déjà le trajet : un livreur dans votre ville, ou un voyageur qui a de la place dans sa valise, par exemple de Paris à Dakar ou de Milan à Rome.",
      "Jalofa Moov mette in contatto chi ha un pacco da spedire e chi fa già il tragitto: un corriere nella tua città, o un viaggiatore con spazio in valigia, per esempio da Parigi a Dakar o da Milano a Roma.",
      "Jalofa Moov connects people who have a parcel to send with people who are already making the trip: a courier in your city, or a traveller with room in their suitcase, for example from Paris to Dakar or from Milan to Rome.",
    ),
    t(
      "Chaque voyageur fixe son prix au kilo. Vous comparez, vous choisissez, vous payez dans l'app, il livre.",
      "Ogni viaggiatore decide il suo prezzo al chilo. Confronti, scegli, paghi nell'app, lui consegna.",
      "Each traveller sets their own price per kilo. You compare, you choose, you pay in the app, they deliver.",
    ),
  ];

  const columns = [
    {
      label: t("Envoyer", "Spedire", "Send"),
      title: t("Envoyez vos colis", "Spedisci i tuoi pacchi", "Send your parcels"),
      steps: [
        t("Indiquez le poids, la taille, le départ et l'arrivée.", "Indica peso, dimensione, partenza e arrivo.", "Enter the weight, the size, the departure and the arrival."),
        t("Comparez les voyageurs disponibles et leurs prix.", "Confronta i viaggiatori disponibili e i loro prezzi.", "Compare the available travellers and their prices."),
        t("Choisissez-en un : il accepte ou refuse votre demande.", "Scegline uno: accetta o rifiuta la tua richiesta.", "Choose one: they accept or decline your request."),
        t(
          "Payez dans l'app après son accord : Wave, Orange Money ou carte.",
          "Paga nell'app dopo il suo sì: carta, Apple Pay o Google Pay.",
          "Pay in the app once they accept: card, Apple Pay, Google Pay, Wave or Orange Money.",
        ),
        t(
          "Le colis est remis au destinataire contre votre code de livraison.",
          "Il pacco viene consegnato al destinatario con il tuo codice di consegna.",
          "The parcel is handed to the recipient in exchange for your delivery code.",
        ),
      ],
    },
    {
      label: t("Porter", "Portare", "Carry"),
      title: t("Portez un colis", "Porta un pacco", "Carry a parcel"),
      steps: [
        t(
          "Inscrivez-vous avec votre pièce d'identité ; Jalofa valide votre compte.",
          "Iscriviti con il tuo documento d'identità; Jalofa convalida il tuo account.",
          "Sign up with your ID; Jalofa approves your account.",
        ),
        t("Publiez votre trajet, vos kilos libres et votre prix au kilo.", "Pubblica il tragitto, i chili liberi e il prezzo al chilo.", "Post your route, your free kilos and your price per kilo."),
        t("Acceptez les demandes qui vous conviennent.", "Accetta le richieste che ti vanno bene.", "Accept the requests that suit you."),
        t(
          "Récupérez le colis et livrez-le contre le code du destinataire.",
          "Ritira il pacco e consegnalo con il codice del destinatario.",
          "Pick up the parcel and deliver it in exchange for the recipient's code.",
        ),
        t(
          "Recevez votre argent après la livraison, moins 10 % de commission Jalofa.",
          "Ricevi i tuoi soldi dopo la consegna, meno il 10 % di commissione Jalofa.",
          "Get your money after delivery, minus a 10% Jalofa commission.",
        ),
      ],
      cta: { href: "/moov/porter-des-colis", text: t("Porter un colis", "Porta un pacco", "Carry a parcel") },
      note: t("18 ans ou plus · pièce d'identité · smartphone", "18+ anni · documento d'identità · smartphone", "18 or over · ID · smartphone"),
    },
  ];

  const safety = [
    t(
      "Rien à payer tant que le voyageur n'a pas accepté.",
      "Non paghi nulla finché il viaggiatore non ha accettato.",
      "Nothing to pay until the traveller has accepted.",
    ),
    t(
      "Votre argent reste bloqué par Jalofa jusqu'à la livraison.",
      "I tuoi soldi restano bloccati da Jalofa fino alla consegna.",
      "Jalofa holds your money until delivery.",
    ),
    t(
      "Chaque voyageur est vérifié sur pièce d'identité.",
      "Ogni viaggiatore è verificato con un documento d'identità.",
      "Every traveller is checked against an ID document.",
    ),
    t(
      "Un code à 4 chiffres prouve que le bon destinataire a reçu le colis.",
      "Un codice di 4 cifre prova che il pacco è arrivato al destinatario giusto.",
      "A 4-digit code proves the right recipient received the parcel.",
    ),
  ];

  const legal: MoovPageSlug[] = ["conditions", "termes-livreur", "confidentialite", "objets-interdits", "faq"];

  return (
    <div className="bg-[#141414] text-[#f3eee4]">
      {/* ───────── Promesse ───────── */}
      {/* Photo (public/moov/hero-appas.jpg) sous un voile charbon, plus dense à gauche sous le texte. */}
      <section className="relative isolate overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/moov/hero-appas.jpg" alt="" aria-hidden className="absolute inset-0 -z-20 size-full object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#141414]/95 via-[#141414]/70 to-[#141414]/30" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#141414] to-transparent" />
      <div className="mx-auto max-w-7xl px-6 pt-24 pb-28 sm:pt-36 sm:pb-40">
        <h1 className="max-w-4xl text-[10vw] font-bold leading-[1.02] tracking-[-0.02em] sm:text-[4.75rem]">
          {/* Mobile : trois lignes (Voyagez, / transportez, / gagnez), taille qui suit
              la largeur de l'écran (10 vw). Dès la tablette : deux lignes. */}
          <span className="block whitespace-nowrap">
            {t("Voyagez,", "Viaggia,", "Travel,")}
            <br className="sm:hidden" /> {t("transportez,", "trasporta,", "carry,")}
          </span>
          <span className="block whitespace-nowrap text-[#f3eee4]/50">{t("gagnez", "guadagna", "earn")}</span>
        </h1>

        {/* Mobile : texte plus petit, peut aller à la ligne. Web : une seule ligne. */}
        <p className="mt-3 max-w-xs sm:mt-5 text-[0.9375rem] leading-relaxed text-[#f3eee4]/70 sm:max-w-none sm:whitespace-nowrap sm:text-lg">
          {t(
            "En ville ou d'un pays à l'autre, quelqu'un fait déjà le trajet.",
            "In città o da un paese all'altro, qualcuno fa già il tragitto.",
            "Across town or across borders, someone is already making the trip.",
          )}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
          {config.storeUrl ? (
            <a
              href={config.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl bg-[#e2dcce] px-8 py-3 text-[15px] sm:min-w-64 sm:px-12 sm:py-4 sm:text-base font-medium text-[#000000] transition-opacity hover:opacity-85"
            >
              {t("Télécharger l'app", "Scarica l'app", "Download the app")}
            </a>
          ) : (
            <Link
              href="/moov/porter-des-colis"
              className="inline-flex items-center justify-center rounded-xl bg-[#e2dcce] px-8 py-3 text-[15px] sm:min-w-64 sm:px-12 sm:py-4 sm:text-base font-medium text-[#000000] transition-opacity hover:opacity-85"
            >
              {t("Porter un colis", "Porta un pacco", "Carry a parcel")}
            </Link>
          )}
        </div>
      </div>
      </section>

      {/* ───────── Qu'est-ce que Jalofa Moov ? ───────── */}
      <section className="border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
            {t("Qu'est-ce que Jalofa Moov ?", "Cos'è Jalofa Moov?", "What is Jalofa Moov?")}
          </h2>
          <div className="space-y-5 text-lg leading-relaxed text-[#f3eee4]/75">
            {intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Envoyer / Porter ───────── */}
      <section id="comment" className="scroll-mt-20 border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl md:grid-cols-2">
          {columns.map((col, c) => (
            <div
              key={col.label}
              className={`px-6 py-20 sm:py-24 ${c === 1 ? "border-t border-[#f3eee4]/15 md:border-t-0 md:border-l md:pl-16" : "md:pr-16"}`}
            >
              <p className="text-[13px] text-[#ff7d00]">{t("Comment ça marche", "Come funziona", "How it works")}</p>
              <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">{col.title}</h2>
              <ul className="mt-12">
                {col.steps.map((step) => (
                  <li key={step} className="border-t border-[#f3eee4]/10 py-3.5 text-[0.9375rem] leading-snug text-[#f3eee4]/85">
                    {step}
                  </li>
                ))}
              </ul>
              {col.cta && (
                <div className="mt-10">
                  <Link
                    href={col.cta.href}
                    className="text-[15px] font-medium underline decoration-[#ff7d00] decoration-2 underline-offset-[6px]"
                  >
                    {col.cta.text}
                  </Link>
                  <p className="mt-4 text-[13px] text-[#f3eee4]/50">{col.note}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ───────── Ce qui vous protège ───────── */}
      <section className="border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
            {t("Ce qui vous protège", "Cosa ti protegge", "What protects you")}
          </h2>
          <ul>
            {safety.map((line) => (
              <li key={line} className="border-t border-[#f3eee4]/10 py-3.5 text-[0.9375rem] leading-snug text-[#f3eee4]/85">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Télécharger l'app (appel à l'action avant le pied de page) ───────── */}
      {/* 08/12/2026 : deux boutons, Google Play et App Store. Google Play = LOGISTIC_PLAY_STORE_URL
          si posée, sinon la fiche Play de com.jalofa.logistic. App Store = ios_store_url de l'admin
          (ou LOGISTIC_APP_STORE_URL) ; vide → « Bientôt sur l'App Store », sans lien. */}
      <section id="telecharger" className="scroll-mt-20 border-t border-[#f3eee4]/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-24 sm:py-32 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-6xl">
              {t("Tout se passe dans l'app", "Tutto succede nell'app", "It all happens in the app")}
            </h2>
            <p className="mt-6 max-w-md text-lg text-[#f3eee4]/70">
              {config.appStoreUrl
                ? t(
                    "Téléchargez Jalofa Moov pour envoyer ou porter un colis. Sur Android et iPhone.",
                    "Scarica Jalofa Moov per spedire o portare un pacco. Su Android e iPhone.",
                    "Download Jalofa Moov to send or carry a parcel. On Android and iPhone.",
                  )
                : t(
                    "Téléchargez Jalofa Moov pour envoyer ou porter un colis. Disponible sur Android, bientôt sur iPhone.",
                    "Scarica Jalofa Moov per spedire o portare un pacco. Disponibile su Android, presto su iPhone.",
                    "Download Jalofa Moov to send or carry a parcel. Available on Android, soon on iPhone.",
                  )}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <StoreButton
              href={config.storeUrl ?? "https://play.google.com/store/apps/details?id=com.jalofa.logistic"}
              icon={<GooglePlayIcon />}
              small={t("Disponible sur", "Disponibile su", "Get it on")}
              name="Google Play"
            />
            <StoreButton
              href={config.appStoreUrl}
              icon={<AppleIcon />}
              small={config.appStoreUrl ? t("Télécharger dans", "Scarica su", "Download on the") : t("Bientôt sur", "Presto su", "Coming soon on")}
              name="App Store"
            />
          </div>
        </div>
      </section>

      {/* ───────── Règles et contact ───────── */}
      <section className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-14 text-[13px] text-[#f3eee4]/60 md:flex-row md:items-center md:justify-between">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {legal.map((slug) => (
            <li key={slug}>
              <Link href={`/moov/${slug}`} className="transition-colors hover:text-[#f3eee4]">
                {moovPageTitle(slug, locale)}
              </Link>
            </li>
          ))}
        </ul>
        {/* Contact public : l'e-mail seulement, jamais le numéro (propriétaire, 26/11/2026). */}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="transition-colors hover:text-[#f3eee4]">
          {SUPPORT_EMAIL}
        </a>
      </section>
    </div>
  );
}

/** Bouton de magasin d'applications : pictogramme + deux lignes. Sans lien → grisé, pas cliquable. */
function StoreButton({
  href,
  icon,
  small,
  name,
}: {
  href: string | null;
  icon: React.ReactNode;
  small: string;
  name: string;
}) {
  const body = (
    <>
      <span className="size-7 shrink-0">{icon}</span>
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[11px]">{small}</span>
        <span className="text-[17px] font-semibold">{name}</span>
      </span>
    </>
  );
  const base = "inline-flex min-w-52 items-center gap-3 rounded-xl px-5 py-3 transition-opacity";
  if (!href) {
    return (
      <span aria-disabled className={`${base} cursor-default border border-[#f3eee4]/20 text-[#f3eee4]/55`}>
        {body}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} bg-[#e2dcce] text-[#000000] hover:opacity-85`}
    >
      {body}
    </a>
  );
}

function GooglePlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-full" fill="currentColor">
      <path d="M3.6 1.8c-.3.3-.4.7-.4 1.2v18c0 .5.1.9.4 1.2l.1.1L13.8 12.2v-.2L3.7 1.7l-.1.1Z" />
      <path d="m17.2 15.6-3.4-3.4v-.2l3.4-3.4.1.1 4 2.3c1.1.6 1.1 1.7 0 2.3l-4 2.3h-.1Z" opacity=".75" />
      <path d="M17.3 15.5 13.8 12 3.6 22.2c.4.4 1 .4 1.7.1l12-6.8" opacity=".55" />
      <path d="M17.3 8.5 5.3 1.7C4.6 1.3 4 1.4 3.6 1.8L13.8 12l3.5-3.5Z" opacity=".9" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-full" fill="currentColor">
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.51 1.25-2.58-.03-.01-2.39-.92-2.4-3.66ZM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.05-.52 2.68-1.28Z" />
    </svg>
  );
}
