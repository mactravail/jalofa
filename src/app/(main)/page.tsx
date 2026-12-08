import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, Plane, Scissors } from "lucide-react";

import Link from "@/components/i18n/link";
import { pickText } from "@/lib/i18n/pick";
import { getLocale } from "@/lib/i18n/server";

// Accueil de jalofa.com (28/11/2026) : deux grandes bannières pleine largeur.
// Signature Jalofa (pour ne ressembler à aucun autre site, demande du propriétaire) :
//   · le trajet en pointillés (Milano ┈✈┈ Paris sur Moov, 01/12/2026), qui devient une couture
//     (Dakar ┈✂┈ Milano) sur la bannière Couture : le fil et le voyage ;
//   · le titre mêle « Jalofa » en serif italique (police du logo) et le nom de
//     l'univers en grande sans grasse, « Moov » en orange ;
//   · le bouton pilule à pastille orange, le même que dans l'app.
//   · JALOFA Moov    → /moov       (photo de voyageurs avec leur valise, ombre brune)
//   · JALOFA Couture → /boutiques  (photo pleine largeur ; l'ancien accueil, intact)
// Couleurs : 60 % sable #E2DCCE, 30 % noir #000000 (essai du propriétaire, 28/11/2026 ; avant : brun prune #312023), 10 % orange #ff7d00.
// Pas de sphère (règle du propriétaire).

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await getLocale());
  return {
    title: {
      absolute: t(
        "JALOFA — Confiez votre colis à un voyageur",
        "JALOFA — Affida il tuo pacco a un viaggiatore",
        "JALOFA — Hand your parcel to a traveller",
      ),
    },
    description: t(
      "JALOFA Moov : envoyez un colis avec quelqu'un qui voyage déjà. JALOFA Couture : la couture sur mesure.",
      "JALOFA Moov: spedisci un pacco con chi viaggia già. JALOFA Couture: la sartoria su misura.",
      "JALOFA Moov: send a parcel with someone who is already travelling. JALOFA Couture: made-to-measure tailoring.",
    ),
  };
}

// Hauteur d'une bannière : l'écran moins l'en-tête, dans des bornes raisonnables.
const BANNER =
  "relative isolate flex flex-col justify-end overflow-hidden scroll-mt-16 bg-[#000000] text-[#f3eee4] h-[calc(100svh-4rem)] min-h-[34rem] max-h-[60rem] md:h-[calc(100svh-4.5rem)]";

export default async function HomePage() {
  const t = pickText(await getLocale());
  const discover = t("Découvrir", "Scopri", "Discover");

  return (
    <div className="flex flex-col gap-1.5 bg-[#e2dcce]">
      <h1 className="sr-only">
        {t("JALOFA : confiez votre colis à un voyageur qui fait le trajet", "JALOFA: affida il tuo pacco a un viaggiatore che fa il tragitto", "JALOFA: hand your parcel to a traveller who is making the trip")}
      </h1>

      {/* ───────── JALOFA Moov ───────── */}
      <section id="moov" aria-labelledby="moov-title" className={BANNER}>
        {/* Photo vue d'en haut : des voyageurs et leur valise (assets/brand/hero-delivery.jpg,
            réduite à 2400 px dans public/moov). Ombre brune par-dessus : forte en bas
            et à gauche (sous le texte), plus légère partout pour calmer la photo. */}
        <Image
          src="/moov/hero-delivery.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[62%_50%]"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[#000000]/35" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#000000]/95 via-[#000000]/30 to-[#000000]/40" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#000000]/60 via-transparent to-transparent" />

        <BannerText
          id="moov-title"
          route={<Route from="Milano" to="Paris" icon={<Plane className="size-4 rotate-45" strokeWidth={1.75} />} />}
          name="Moov"
          accent
          line={t("Confiez votre colis à un voyageur qui fait le trajet.", "Affida il tuo pacco a un viaggiatore che fa il tragitto.", "Hand your parcel to a traveller who is making the trip.")}
        >
          <PillLink href="/moov">{discover}</PillLink>
          <Link
            href="/moov/porter-des-colis"
            className="text-[13px] tracking-[0.14em] text-[#f3eee4]/80 uppercase underline decoration-[#ff7d00] decoration-2 underline-offset-[7px] transition-colors hover:text-[#f3eee4]"
          >
            {t("Proposer un trajet", "Offri un tragitto", "Offer a trip")}
          </Link>
        </BannerText>
      </section>

      {/* ───────── JALOFA Couture ───────── */}
      <section id="couture" aria-labelledby="couture-title" className={BANNER}>
        <Image
          src="/collection femme/coppia.png"
          alt=""
          fill
          sizes="100vw"
          className="-z-20 object-cover object-[60%_25%]"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#000000]/95 via-[#000000]/30 to-[#000000]/40" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#000000]/60 via-transparent to-transparent" />

        <BannerText
          id="couture-title"
          route={<Route from="Dakar" to="Milano" icon={<Scissors className="size-4 -rotate-90" strokeWidth={1.75} />} />}
          name="Couture"
          line={t("Cousu sur mesure par nos tailleurs.", "Cucito su misura dai nostri sarti.", "Made to measure by our tailors.")}
        >
          <PillLink href="/boutiques">{discover}</PillLink>
        </BannerText>
      </section>
    </div>
  );
}

/**
 * Le bas à gauche d'une bannière : le trajet en pointillés, le titre
 * (« Jalofa » en serif italique + le nom de l'univers), une phrase, les boutons.
 */
function BannerText({
  id,
  route,
  name,
  accent = false,
  line,
  children,
}: {
  id: string;
  route: ReactNode;
  name: string;
  /** Nom de l'univers en orange (Moov). */
  accent?: boolean;
  line: string;
  children: ReactNode;
}) {
  return (
    <div className="relative px-6 pb-12 sm:px-8 md:px-12 md:pb-16">
      {route}
      <h2 id={id} className="mt-5 flex flex-col leading-[0.85] md:mt-7">
        <span className="font-wordmark text-4xl text-[#e2dcce] sm:text-5xl md:text-6xl">Jalofa</span>
        <span
          className={`-mt-1 text-[4.25rem] font-bold tracking-[-0.04em] sm:text-8xl md:text-[9rem] lg:text-[11rem] ${
            accent ? "text-[#ff7d00]" : "text-[#f3eee4]"
          }`}
        >
          {name}
        </span>
      </h2>
      <p className="mt-4 max-w-md text-[17px] text-[#f3eee4]/80 md:mt-6 md:text-xl">{line}</p>
      <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8 md:mt-10">{children}</div>
    </div>
  );
}

/**
 * Le trajet en pointillés (celui de l'écran de bienvenue de l'app) : deux villes
 * reliées par un trait pointillé sable, un pictogramme orange au milieu
 * (avion pour Moov, ciseaux pour Couture : le pointillé devient une couture).
 */
function Route({ from, to, icon }: { from: string; to: string; icon: ReactNode }) {
  const dash = "h-0 w-10 border-t-2 border-dashed border-[#e2dcce]/70 sm:w-16 md:w-24";
  return (
    <p className="flex items-center gap-3 text-[13px] tracking-[0.14em] text-[#e2dcce] uppercase md:text-sm">
      <span>{from}</span>
      <span aria-hidden className={dash} />
      <span aria-hidden className="grid size-8 place-items-center rounded-full border border-[#ff7d00]/60 text-[#ff7d00]">
        {icon}
      </span>
      <span aria-hidden className={dash} />
      <span>{to}</span>
    </p>
  );
}

/** Bouton pilule sable à pastille orange (le même style que dans l'app). */
function PillLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex w-full items-center justify-between gap-6 rounded-full bg-[#e2dcce] py-2 pr-2 pl-7 text-base font-medium text-[#000000] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)] transition-transform duration-300 hover:-translate-y-0.5 sm:w-auto"
    >
      {children}
      <span
        aria-hidden
        className="grid size-11 shrink-0 place-items-center rounded-full bg-[#ff7d00] text-[#000000] transition-transform duration-300 group-hover:rotate-45"
      >
        <ArrowUpRight className="size-5" strokeWidth={2} />
      </span>
    </Link>
  );
}
