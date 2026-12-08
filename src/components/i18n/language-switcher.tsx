"use client";

import { useSearchParams } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";

import { useLocale } from "@/components/i18n/locale-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALES, localeSupportsPath, localizeHref, type Locale } from "@/lib/i18n/config";
import { usePathname } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

/** Nom de chaque langue, écrit dans cette langue. */
const NAMES: Record<Locale, string> = { fr: "Français", it: "Italiano", en: "English" };

/**
 * Langue du site : « FR ⌄ », qui ouvre la liste des langues (08/12/2026,
 * demande du propriétaire : plus de « FR | IT | EN » côte à côte ; comme le
 * bouton de langue de l'app). English seulement là où la page existe en
 * anglais (Jalofa Moov).
 *
 * Changer de langue recharge la page : le proxy mémorise le choix dans un
 * cookie — `/it/...` ou `/en/...`, et `?lang=fr` pour revenir au français.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hrefFor = (target: Locale) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.delete("lang");
    if (target === "fr") params.set("lang", "fr");
    const qs = params.toString();
    return `${localizeHref(pathname, target)}${qs ? `?${qs}` : ""}`;
  };

  const locales = LOCALES.filter((l) => localeSupportsPath(l, pathname));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Langue : ${NAMES[locale]}`}
        className={cn(
          "flex items-center gap-1 text-xs tracking-[0.1em] uppercase transition-opacity outline-none hover:opacity-70 focus-visible:opacity-70",
          className,
        )}
      >
        <span className="font-semibold">{locale}</span>
        <ChevronDown aria-hidden className="size-3.5 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-36">
        {locales.map((l) => (
          <DropdownMenuItem
            key={l}
            lang={l}
            onClick={() => {
              if (l !== locale) window.location.assign(hrefFor(l));
            }}
            className="justify-between gap-6"
          >
            {NAMES[l]}
            {l === locale && <Check aria-hidden className="size-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
