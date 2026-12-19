"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

import Link from "@/components/i18n/link";
import { useLocale } from "@/components/i18n/locale-provider";
import {
  SERVER_CONSENT,
  readConsent,
  saveConsent,
  subscribeConsent,
  type ConsentChoice,
} from "@/lib/consent";
import { stripLocale } from "@/lib/i18n/config";
import { pickText } from "@/lib/i18n/pick";
import { META_PIXEL_ENABLED } from "@/lib/meta-pixel";

/**
 * Bandeau cookies, en bas de chaque page tant que le visiteur n'a pas choisi.
 * « Refuser » et « Accepter » ont la même taille et la même place : refuser
 * doit être aussi simple qu'accepter. Le détail est sur /cookies.
 */
export function CookieBanner() {
  const t = pickText(useLocale());
  const pathname = usePathname() ?? "/";
  // Pas de bandeau pendant le rendu serveur : le choix n'est connu que du navigateur.
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => SERVER_CONSENT);
  // Le choix se change ensuite sur /cookies. L'admin n'est pas une page publique : pas de bandeau.
  if (consent !== null || stripLocale(pathname).startsWith("/admin")) return null;

  const choose = (choice: ConsentChoice) => saveConsent(choice);

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t("Cookies", "Cookie", "Cookies")}
      className="fixed inset-x-0 bottom-0 z-[60] px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#f3eee4]/15 bg-[#000000] p-4 text-[#f3eee4] shadow-lg sm:p-5">
        <p className="text-sm leading-relaxed text-[#f3eee4]/85">
          {META_PIXEL_ENABLED
            ? t(
                "Nous utilisons des cookies nécessaires au site : connexion, panier, langue. Avec votre accord, nous comptons aussi les visites et mesurons nos publicités Facebook et Instagram avec le pixel de Meta. ",
                "Usiamo cookie necessari al sito: accesso, carrello, lingua. Con il tuo consenso contiamo anche le visite e misuriamo le nostre pubblicità su Facebook e Instagram con il pixel di Meta. ",
                "We use cookies the site needs: login, cart, language. With your consent, we also count visits and measure our Facebook and Instagram ads with the Meta pixel. ",
              )
            : t(
                "Nous utilisons des cookies nécessaires au site : connexion, panier, langue. Avec votre accord, nous comptons aussi les visites, sans publicité et sans les partager. ",
                "Usiamo cookie necessari al sito: accesso, carrello, lingua. Con il tuo consenso contiamo anche le visite, senza pubblicità e senza condividerle. ",
                "We use cookies the site needs: login, cart, language. With your consent, we also count visits, with no advertising and no sharing. ",
              )}
          <Link href="/cookies" className="underline decoration-[#ff7d00] underline-offset-4 hover:text-[#f3eee4]">
            {t("En savoir plus", "Scopri di più", "Learn more")}
          </Link>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => choose("essential")}
            className="h-11 rounded-xl border border-[#e2dcce] text-sm font-medium text-[#e2dcce] transition-colors hover:bg-[#e2dcce]/10"
          >
            {t("Refuser", "Rifiuta", "Decline")}
          </button>
          <button
            type="button"
            onClick={() => choose("all")}
            className="h-11 rounded-xl border border-[#e2dcce] bg-[#e2dcce] text-sm font-medium text-[#000000] transition-colors hover:bg-[#e2dcce]/90"
          >
            {t("Accepter", "Accetta", "Accept")}
          </button>
        </div>
      </div>
    </div>
  );
}
