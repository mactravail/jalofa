import type { Metadata } from "next";

import Link from "@/components/i18n/link";
import { getLocale } from "@/lib/i18n/server";
import { getMoovConfig, MOOV_PAGES, type MoovPageSlug } from "@/lib/logistic/public-content";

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
  const it = (await getLocale()) === "it";
  return {
    title: "Jalofa Moov",
    description: it
      ? "Spedisci un pacco con chi parte già. Oppure porta un pacco e guadagna."
      : "Envoyez un colis avec quelqu'un qui part déjà. Ou portez un colis et gagnez de l'argent.",
  };
}

const SUPPORT_EMAIL = "mactravail23@gmail.com";

export default async function MoovPage() {
  const locale = await getLocale();
  const it = locale === "it";
  const t = (fr: string, itText: string) => (it ? itText : fr);
  const config = await getMoovConfig();

  // 08/12/2026 (propriétaire : « explique c'est quoi Jalofa Moov et comment elle
  // fonctionne ») : présentation, étapes complètes, ce qui protège le client.
  const intro = [
    t(
      "Jalofa Moov met en relation ceux qui ont un colis à envoyer et ceux qui font déjà le trajet : un livreur dans votre ville, ou un voyageur qui a de la place dans sa valise, par exemple de Paris à Dakar ou de Milan à Rome.",
      "Jalofa Moov mette in contatto chi ha un pacco da spedire e chi fa già il tragitto: un corriere nella tua città, o un viaggiatore con spazio in valigia, per esempio da Parigi a Dakar o da Milano a Roma.",
    ),
    t(
      "Chaque voyageur fixe son prix au kilo. Vous comparez, vous choisissez, vous payez dans l'app, il livre.",
      "Ogni viaggiatore decide il suo prezzo al chilo. Confronti, scegli, paghi nell'app, lui consegna.",
    ),
  ];

  const columns = [
    {
      label: t("Envoyer", "Spedire"),
      title: t("Envoyez vos colis", "Spedisci i tuoi pacchi"),
      steps: [
        t("Indiquez le poids, la taille, le départ et l'arrivée.", "Indica peso, dimensione, partenza e arrivo."),
        t("Comparez les voyageurs disponibles et leurs prix.", "Confronta i viaggiatori disponibili e i loro prezzi."),
        t("Choisissez-en un : il accepte ou refuse votre demande.", "Scegline uno: accetta o rifiuta la tua richiesta."),
        t(
          "Payez dans l'app après son accord : Wave, Orange Money ou carte.",
          "Paga nell'app dopo il suo sì: carta, Apple Pay o Google Pay.",
        ),
        t(
          "Le colis est remis au destinataire contre votre code de livraison.",
          "Il pacco viene consegnato al destinatario con il tuo codice di consegna.",
        ),
      ],
    },
    {
      label: t("Porter", "Portare"),
      title: t("Portez un colis", "Porta un pacco"),
      steps: [
        t(
          "Inscrivez-vous avec votre pièce d'identité ; Jalofa valide votre compte.",
          "Iscriviti con il tuo documento d'identità; Jalofa convalida il tuo account.",
        ),
        t("Publiez votre trajet, vos kilos libres et votre prix au kilo.", "Pubblica il tragitto, i chili liberi e il prezzo al chilo."),
        t("Acceptez les demandes qui vous conviennent.", "Accetta le richieste che ti vanno bene."),
        t(
          "Récupérez le colis et livrez-le contre le code du destinataire.",
          "Ritira il pacco e consegnalo con il codice del destinatario.",
        ),
        t(
          "Recevez votre argent après la livraison, moins 10 % de commission Jalofa.",
          "Ricevi i tuoi soldi dopo la consegna, meno il 10 % di commissione Jalofa.",
        ),
      ],
      cta: { href: "/moov/porter-des-colis", text: t("Porter un colis", "Porta un pacco") },
      note: t("18 ans ou plus · pièce d'identité · smartphone", "18+ anni · documento d'identità · smartphone"),
    },
  ];

  const safety = [
    t(
      "Rien à payer tant que le voyageur n'a pas accepté.",
      "Non paghi nulla finché il viaggiatore non ha accettato.",
    ),
    t(
      "Votre argent reste bloqué par Jalofa jusqu'à la livraison.",
      "I tuoi soldi restano bloccati da Jalofa fino alla consegna.",
    ),
    t(
      "Chaque voyageur est vérifié sur pièce d'identité.",
      "Ogni viaggiatore è verificato con un documento d'identità.",
    ),
    t(
      "Un code à 4 chiffres prouve que le bon destinataire a reçu le colis.",
      "Un codice di 4 cifre prova che il pacco è arrivato al destinatario giusto.",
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
            {t("Voyagez,", "Viaggia,")}
            <br className="sm:hidden" /> {t("transportez,", "trasporta,")}
          </span>
          <span className="block whitespace-nowrap text-[#f3eee4]/50">{t("gagnez", "guadagna")}</span>
        </h1>

        {/* Mobile : texte plus petit, peut aller à la ligne. Web : une seule ligne. */}
        <p className="mt-3 max-w-xs sm:mt-5 text-[0.9375rem] leading-relaxed text-[#f3eee4]/70 sm:max-w-none sm:whitespace-nowrap sm:text-lg">
          {t(
            "En ville ou d'un pays à l'autre, quelqu'un fait déjà le trajet.",
            "In città o da un paese all'altro, qualcuno fa già il tragitto.",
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
              {t("Télécharger l'app", "Scarica l'app")}
            </a>
          ) : (
            <Link
              href="/moov/porter-des-colis"
              className="inline-flex items-center justify-center rounded-xl bg-[#e2dcce] px-8 py-3 text-[15px] sm:min-w-64 sm:px-12 sm:py-4 sm:text-base font-medium text-[#000000] transition-opacity hover:opacity-85"
            >
              {t("Porter un colis", "Porta un pacco")}
            </Link>
          )}
        </div>
      </div>
      </section>

      {/* ───────── Qu'est-ce que Jalofa Moov ? ───────── */}
      <section className="border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
            {t("Qu'est-ce que Jalofa Moov ?", "Cos'è Jalofa Moov?")}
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
              <p className="text-[13px] text-[#ff7d00]">{t("Comment ça marche", "Come funziona")}</p>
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
            {t("Ce qui vous protège", "Cosa ti protegge")}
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
      {/* Le site sera mis en ligne quand l'app sera sur Google Play : bouton toujours actif.
          Lien = LOGISTIC_PLAY_STORE_URL si posée, sinon la fiche Play de com.jalofa.logistic. */}
      <section className="border-t border-[#f3eee4]/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-24 sm:py-32 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-6xl">
              {t("Tout se passe dans l'app", "Tutto succede nell'app")}
            </h2>
            <p className="mt-6 max-w-md text-lg text-[#f3eee4]/70">
              {t(
                "Téléchargez Jalofa Moov pour envoyer ou porter un colis. Disponible sur Android, bientôt sur iPhone.",
                "Scarica Jalofa Moov per spedire o portare un pacco. Disponibile su Android, presto su iPhone.",
              )}
            </p>
          </div>
          <a
            href={config.storeUrl ?? "https://play.google.com/store/apps/details?id=com.jalofa.logistic"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center self-start rounded-xl bg-[#e2dcce] px-8 py-3 text-[15px] font-medium text-[#000000] transition-opacity hover:opacity-85 sm:min-w-64 sm:px-12 sm:py-4 sm:text-base md:self-auto"
          >
            {t("Télécharger sur Google Play", "Scarica da Google Play")}
          </a>
        </div>
      </section>

      {/* ───────── Règles et contact ───────── */}
      <section className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-14 text-[13px] text-[#f3eee4]/60 md:flex-row md:items-center md:justify-between">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {legal.map((slug) => (
            <li key={slug}>
              <Link href={`/moov/${slug}`} className="transition-colors hover:text-[#f3eee4]">
                {it ? MOOV_PAGES[slug].titleIt : MOOV_PAGES[slug].titleFr}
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
