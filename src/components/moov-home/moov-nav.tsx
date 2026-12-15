"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import Link from "@/components/i18n/link";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useLocale } from "@/components/i18n/locale-provider";
import { pickText } from "@/lib/i18n/pick";
import { PICKUP_POINTS_OPEN } from "@/lib/logistic/pickup-points";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string };
/** `top` : petit mot au-dessus, `main` : grand mot en majuscules (barre d'ordinateur). */
type NavItem = { label: string; top: string; main: string; href?: string; links?: NavLink[] };

/**
 * En-tête des pages Jalofa Moov (/moov et ses pages), 14/12/2026 (propriétaire :
 * menu « nos services, pour qui… » comme les sites de livraison entre
 * particuliers ; « dans Jalofa Moov on ne doit pas voir Jalofa Couture »).
 * 15/12/2026 (propriétaire, modèle Fabrique Milano) : entrées sur deux lignes
 * séparées par un trait vertical, photo sombre derrière la moitié gauche, bouton
 * « Se connecter » orange et trois traits à droite, aussi sur ordinateur.
 * Aucun lien vers la partie Couture. Ordinateur : menus déroulants au survol ou
 * au clic. Téléphone : menu plein écran, groupes dépliés.
 */
export function MoovNav({ isAuthenticated, userMenu }: { isAuthenticated: boolean; userMenu: React.ReactNode }) {
  const t = pickText(useLocale());
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  // Échap ferme tout ; un clic ailleurs ferme le menu déroulant.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const items: NavItem[] = [
    {
      label: t("Envoyer un colis", "Spedisci un pacco", "Send a parcel"),
      top: t("Envoyer", "Spedisci", "Send"),
      main: t("Un colis", "Un pacco", "A parcel"),
      href: "/moov#comment",
    },
    {
      label: t("Nos services", "Servizi", "Services"),
      top: t("Nos", "I nostri", "Our"),
      main: t("Services", "Servizi", "Services"),
      links: [
        { href: "/moov#en-ville", label: t("Livraison en ville", "Consegna in città", "Delivery in town") },
        { href: "/moov#entre-pays", label: t("Entre villes et pays", "Tra città e paesi", "Between cities and countries") },
        { href: "/moov#deux-etapes", label: t("Jusqu'à la porte, en deux étapes", "Fino alla porta, in due tappe", "To the door, in two legs") },
        { href: "/moov#annonce", label: t("Annonce de colis", "Annuncio di pacco", "Parcel listing") },
        { href: "/moov#demenagement", label: t("Déménagement", "Trasloco", "Moving") },
        { href: "/moov#objets", label: t("Ce que vous pouvez envoyer", "Cosa puoi spedire", "What you can send") },
      ],
    },
    {
      label: t("Pour qui ?", "Per chi?", "Who it's for"),
      top: t("Pour", "Per", "Who"),
      main: t("Qui ?", "Chi?", "It's for"),
      links: [
        { href: "/moov#particuliers", label: t("Particuliers", "Privati", "Individuals") },
        { href: "/moov#diaspora", label: t("Diaspora", "Diaspora", "Diaspora") },
        { href: "/moov#boutiques", label: t("Boutiques et commerces", "Negozi e commercianti", "Shops and retailers") },
        { href: "/moov#e-commerce", label: t("E-commerce et vendeurs en ligne", "E-commerce e venditori online", "E-commerce and online sellers") },
        { href: "/moov#ateliers", label: t("Ateliers et artisans", "Laboratori e artigiani", "Workshops and makers") },
        { href: "/moov/entreprises", label: t("Entreprises : nous écrire", "Aziende: scrivici", "Business: contact us") },
      ],
    },
    {
      label: t("Porter des colis", "Porta pacchi", "Carry parcels"),
      top: t("Porter", "Porta", "Carry"),
      main: t("Des colis", "Pacchi", "Parcels"),
      links: [
        { href: "/moov/porter-des-colis", label: t("S'inscrire pour porter des colis", "Iscriviti per portare pacchi", "Sign up to carry parcels") },
        { href: "/moov#voyageurs", label: t("Voyageurs et GP", "Viaggiatori e GP", "Travellers and GPs") },
        { href: "/moov#chauffeurs", label: t("Chauffeurs et livreurs à moto", "Autisti e corrieri in moto", "Drivers and motorbike couriers") },
        ...(PICKUP_POINTS_OPEN
          ? [{ href: "/moov/point-de-recuperation", label: t("Devenir point de récupération", "Diventa punto di ritiro", "Become a pickup point") }]
          : []),
        { href: "/moov/termes-livreur", label: t("Termes livreur", "Termini corriere", "Courier terms") },
      ],
    },
    {
      label: t("Aide", "Aiuto", "Help"),
      top: t("Besoin", "Hai bisogno", "Need"),
      main: t("D'aide ?", "D'aiuto?", "Help?"),
      links: [
        { href: "/moov/aide", label: t("Centre d'aide", "Centro assistenza", "Help centre") },
        { href: "/moov/faq", label: t("Questions fréquentes", "Domande frequenti", "FAQ") },
        { href: "/moov#securite", label: t("Ce qui vous protège", "Cosa ti protegge", "What protects you") },
        { href: "/moov/objets-interdits", label: t("Objets interdits", "Oggetti vietati", "Prohibited items") },
        { href: "/moov/conditions", label: t("Conditions d'utilisation", "Condizioni d'uso", "Terms of use") },
      ],
    },
  ];

  const close = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#000000] text-[#f3eee4]">
      {/* Photo sombre à gauche, fondue dans le noir : décor seulement. */}
      <div aria-hidden className="absolute inset-y-0 left-0 w-full overflow-hidden lg:w-[68%]">
        <Image src="/moov/hero-delivery.jpg" alt="" fill sizes="70vw" className="object-cover object-[center_45%]" />
        <div className="absolute inset-0 bg-[#000000]/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#000000]" />
      </div>
      <div ref={navRef} className="relative flex h-16 items-center gap-6 px-5 md:h-20 md:px-8 lg:h-24 xl:gap-12 xl:px-12">
        {/* Logo : JALOFA + Moov, renvoie à /moov (pas à l'accueil Couture). */}
        <Link href="/moov" aria-label="Jalofa Moov" onClick={close} className="flex shrink-0 flex-col items-center gap-1 md:gap-1.5">
          <Image
            src="/brand/jalofa-logo-sable.png"
            alt={APP_NAME}
            width={1935}
            height={377}
            priority
            className="h-5 w-auto select-none md:h-6"
          />
          <span className="text-[15px] font-semibold leading-none text-[#ff7d00] md:text-[17px]">Moov</span>
        </Link>

        {/* Ordinateur */}
        <nav aria-label={t("Navigation Jalofa Moov", "Navigazione Jalofa Moov", "Jalofa Moov navigation")} className="hidden lg:block">
          <ul className="flex items-center gap-4 xl:gap-7">
            {items.map((item) => {
              const text = (
                <>
                  <span className="block text-[11px] leading-tight font-normal text-[#f3eee4]/80 xl:text-[12px]">{item.top}</span>
                  <span className="block text-[16px] leading-tight font-bold whitespace-nowrap uppercase xl:text-[21px]">{item.main}</span>
                </>
              );
              const box = "block border-l border-[#f3eee4]/80 py-0.5 pl-2.5 text-left transition-colors hover:text-[#ff7d00]";
              return item.links ? (
                <li
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(item.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    aria-expanded={openMenu === item.label}
                    onClick={() => setOpenMenu((v) => (v === item.label ? null : item.label))}
                    className={cn(box, openMenu === item.label && "text-[#ff7d00]")}
                  >
                    {text}
                  </button>
                  {openMenu === item.label && (
                    <div className="absolute top-full left-0 pt-3">
                      <ul className="min-w-64 rounded-xl border border-[#f3eee4]/10 bg-[#141414] p-2 shadow-2xl shadow-black/60">
                        {item.links.map((l) => (
                          <li key={l.href}>
                            <Link
                              href={l.href}
                              onClick={close}
                              className="block rounded-lg px-3 py-2.5 text-[14px] text-[#f3eee4]/85 transition-colors hover:bg-[#f3eee4]/5 hover:text-[#f3eee4]"
                            >
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ) : (
                <li key={item.label}>
                  <Link href={item.href!} onClick={close} className={box}>
                    {text}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-3 md:gap-5">
          <LanguageSwitcher className="hidden text-[#f3eee4] sm:flex" />
          {isAuthenticated ? (
            userMenu
          ) : (
            <Link href="/connexion" className="hidden rounded-md bg-[#ff7d00] px-4 py-2 text-[14px] font-semibold tracking-[0.04em] whitespace-nowrap text-[#000000] uppercase transition-opacity hover:opacity-85 sm:inline-block">
              {t("Se connecter", "Accedi", "Sign in")}
            </Link>
          )}
          <span aria-hidden className="hidden h-14 w-px bg-[#f3eee4]/20 lg:block" />
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setMobileOpen((v) => !v);
            }}
            aria-expanded={mobileOpen}
            aria-controls="moov-menu"
            aria-label={t("Menu", "Menu", "Menu")}
            className="-mr-2 grid size-10 place-items-center"
          >
            <span aria-hidden className="flex w-6 flex-col gap-[5px]">
              <span className={cn("h-0.5 w-full bg-current transition-transform", mobileOpen && "translate-y-[7px] rotate-45")} />
              <span className={cn("h-0.5 w-full bg-current transition-opacity", mobileOpen && "opacity-0")} />
              <span className={cn("h-0.5 w-full bg-current transition-transform", mobileOpen && "-translate-y-[7px] -rotate-45")} />
            </span>
          </button>
        </div>
      </div>

      {/* Menu complet (trois traits) : liste sur téléphone, colonnes sur ordinateur. */}
      {mobileOpen && (
        <nav
          id="moov-menu"
          aria-label={t("Navigation Jalofa Moov", "Navigazione Jalofa Moov", "Jalofa Moov navigation")}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#f3eee4]/10 bg-[#000000] px-5 pt-2 pb-8 md:max-h-[calc(100dvh-5rem)] md:px-8 lg:max-h-[calc(100dvh-6rem)] lg:pt-8 xl:px-12"
        >
          <ul className="lg:grid lg:grid-cols-5 lg:gap-8">
            {items.map((item) => (
              <li key={item.label} className="border-b border-[#f3eee4]/10 py-4 lg:border-b-0 lg:py-0">
                {item.links ? (
                  <>
                    <p className="text-[13px] text-[#ff7d00]">{item.label}</p>
                    <ul className="mt-2">
                      {item.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} onClick={close} className="block py-2 text-[17px] lg:text-[15px] transition-colors hover:text-[#ff7d00]">
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link href={item.href!} onClick={close} className="block text-[17px] font-medium transition-colors hover:text-[#ff7d00]">
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 lg:hidden">
            <Link
              href="/moov#telecharger"
              onClick={close}
              className="rounded-full bg-[#e2dcce] px-5 py-3 text-center text-[15px] font-medium text-[#000000]"
            >
              {t("Télécharger l'app", "Scarica l'app", "Get the app")}
            </Link>
            {!isAuthenticated && (
              <Link href="/connexion" onClick={close} className="rounded-full border border-[#f3eee4]/40 px-5 py-3 text-center text-[15px]">
                {t("Se connecter", "Accedi", "Sign in")}
              </Link>
            )}
          </div>
          <LanguageSwitcher className="mt-6 text-[#f3eee4] sm:hidden" />
        </nav>
      )}
    </header>
  );
}
