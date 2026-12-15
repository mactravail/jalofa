import Image from "next/image";

import Link from "@/components/i18n/link";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { APP_NAME } from "@/lib/constants";
import { pickText } from "@/lib/i18n/pick";
import { PICKUP_POINTS_OPEN } from "@/lib/logistic/pickup-points";
import { getLocale } from "@/lib/i18n/server";

/**
 * Pied de page de l'accueil : court, sur fond noir. Chaque lien mène à une page
 * qui existe (pas de page « À propos » dédiée : elle renvoie à /moov, qui
 * présente le service).
 */
export async function HomeFooter() {
  const t = pickText(await getLocale());

  const columns = [
    {
      title: "Jalofa Moov",
      links: [
        { href: "/moov", label: t("À propos", "Chi siamo", "About") },
        { href: "/moov#services", label: t("Nos services", "I nostri servizi", "Our services") },
        { href: "/moov#objets", label: t("Ce que vous pouvez envoyer", "Cosa puoi spedire", "What you can send") },
        { href: "/moov/porter-des-colis", label: t("Porter des colis", "Porta pacchi", "Carry parcels") },
        ...(PICKUP_POINTS_OPEN
          ? [{ href: "/moov/point-de-recuperation", label: t("Devenir point de récupération", "Diventa punto di ritiro", "Become a pickup point") }]
          : []),
      ],
    },
    {
      title: t("Pour qui ?", "Per chi?", "Who it's for"),
      links: [
        { href: "/moov#particuliers", label: t("Particuliers", "Privati", "Individuals") },
        { href: "/moov#boutiques", label: t("Boutiques et commerces", "Negozi e commercianti", "Shops and retailers") },
        { href: "/moov#e-commerce", label: t("E-commerce", "E-commerce", "E-commerce") },
        { href: "/moov#voyageurs", label: t("Voyageurs et GP", "Viaggiatori e GP", "Travellers and GPs") },
      ],
    },
    {
      title: t("Aide", "Aiuto", "Help"),
      links: [
        { href: "/moov/aide", label: t("Centre d'aide", "Centro assistenza", "Help centre") },
        { href: "/moov/faq", label: t("Questions fréquentes", "Domande frequenti", "FAQ") },
        { href: "/moov/conditions", label: t("Conditions d'utilisation", "Condizioni d'uso", "Terms of use") },
        { href: "/moov/confidentialite", label: t("Confidentialité", "Privacy", "Privacy") },
      ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-[#f3eee4]/10 bg-[#000000] text-[#f3eee4]">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-16 pb-12 md:grid-cols-[1.2fr_2fr]">
        <div>
          <Link href="/moov" aria-label="Jalofa Moov">
            <Image
              src="/brand/jalofa-logo-sable.png"
              alt={APP_NAME}
              width={1935}
              height={377}
              className="h-7 w-auto"
            />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-sm text-[#f3eee4]/50">{col.title}</h2>
              <ul className="mt-4 space-y-3 text-[15px]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-[#f3eee4]/85 transition-colors hover:text-[#ff7d00]">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-[#f3eee4]/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-6 text-xs text-[#f3eee4]/50 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {APP_NAME}. {t("Tous droits réservés.", "Tutti i diritti riservati.", "All rights reserved.")}
          </p>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/mentions-legales" className="hover:text-[#f3eee4]">
              {t("Mentions légales", "Note legali", "Legal notice")}
            </Link>
            <Link href="/cookies" className="hover:text-[#f3eee4]">
              {t("Cookies", "Cookie", "Cookies")}
            </Link>
            <LanguageSwitcher />
          </nav>
        </div>
      </div>
    </footer>
  );
}
