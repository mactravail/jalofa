"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import Link from "@/components/i18n/link";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useLocale } from "@/components/i18n/locale-provider";
import { pickText } from "@/lib/i18n/pick";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * L'en-tête de l'accueil (28/11/2026, sur le modèle demandé par le propriétaire) :
 * barre noire (essai du 28/11/2026 ; avant : brun prune #312023), menu à gauche, logo JALOFA au centre, à droite la langue et
 * « Accéder » en petites capitales espacées. Le menu ouvre Moov, Couture et
 * « Proposer un trajet ». Aussi sur /moov/porter-des-colis. Les autres pages
 * (boutiques, compte…) gardent l'en-tête du site (`home-header.tsx`).
 * Accueil seul, sur mobile (30/11/2026, propriétaire) : FR / IT à la place
 * d'« Accéder ».
 */
export function HomeNav({
  isAuthenticated,
  userMenu,
  isHome = false,
  isCommercial = false,
}: {
  isAuthenticated: boolean;
  userMenu: React.ReactNode;
  isHome?: boolean;
  isCommercial?: boolean;
}) {
  const t = pickText(useLocale());
  const [open, setOpen] = useState(false);

  // Échap ferme le menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: "/moov", label: "Jalofa Moov" },
    { href: "/boutiques", label: "Jalofa Couture" },
    { href: "/moov/porter-des-colis", label: t("Proposer un trajet", "Offri un tragitto", "Offer a trip") },
    ...(isCommercial
      ? [{ href: "/logistic/commercial", label: t("Espace commercial", "Area commerciale", "Sales dashboard") }]
      : []),
  ];

  const caps = "text-[13px] tracking-[0.14em] uppercase transition-opacity hover:opacity-70";

  return (
    <header className="sticky top-0 z-40 bg-[#000000] text-[#f3eee4]">
      <div className="relative mx-auto flex h-16 items-center justify-between px-5 md:h-[4.5rem] md:px-7">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="home-menu"
          aria-label={t("Menu", "Menu", "Menu")}
          className="-ml-2 grid size-10 place-items-center"
        >
          <span aria-hidden className="flex w-6 flex-col gap-[7px]">
            <span className={cn("h-px w-full bg-current transition-transform", open && "translate-y-[4px] rotate-45")} />
            <span className={cn("h-px w-full bg-current transition-transform", open && "-translate-y-[4px] -rotate-45")} />
          </span>
        </button>

        <Link
          href="/"
          aria-label={t("JALOFA — accueil", "JALOFA — home", "JALOFA — home")}
          className="absolute left-1/2 -translate-x-1/2"
        >
          <Image
            src="/brand/jalofa-logo-sable.png"
            alt={APP_NAME}
            width={1935}
            height={377}
            priority
            className="h-5 w-auto select-none md:h-7"
          />
        </Link>

        <div className="flex items-center gap-4 md:gap-6">
          <LanguageSwitcher className={cn("text-[#f3eee4]", isHome ? "flex" : "hidden sm:flex")} />
          {isAuthenticated ? (
            userMenu
          ) : (
            <Link href="/connexion" className={cn(caps, isHome && "hidden sm:inline")}>
              {t("Accéder", "Accedi", "Sign in")}
            </Link>
          )}
        </div>
      </div>

      {open && (
        <nav
          id="home-menu"
          aria-label={t("Navigation principale", "Navigazione principale", "Main navigation")}
          className="border-t border-[#f3eee4]/10 px-5 pt-2 pb-7 md:px-7"
        >
          <ul className="max-w-md">
            {links.map((l) => (
              <li key={l.href} className="border-b border-[#f3eee4]/10">
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block py-4 text-lg transition-colors hover:text-[#ff7d00]"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          {!isHome && <LanguageSwitcher className="mt-6 text-[#f3eee4] sm:hidden" />}
        </nav>
      )}
    </header>
  );
}
