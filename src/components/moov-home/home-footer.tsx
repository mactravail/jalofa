import Image from "next/image";

import Link from "@/components/i18n/link";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { APP_NAME } from "@/lib/constants";
import { getLocale } from "@/lib/i18n/server";

/**
 * Pied de page de l'accueil : court, sur fond noir. Chaque lien mène à une page
 * qui existe (pas de page « À propos » dédiée : elle renvoie à /moov, qui
 * présente le service).
 */
export async function HomeFooter() {
  const it = (await getLocale()) === "it";
  const t = (fr: string, itText: string) => (it ? itText : fr);

  const columns = [
    {
      title: "Jalofa Moov",
      links: [
        { href: "/moov", label: t("À propos de JALOFA", "Chi è JALOFA") },
        { href: "/moov", label: t("Envoyer un colis", "Spedisci un pacco") },
        { href: "/moov/porter-des-colis", label: t("Proposer un trajet", "Offri un tragitto") },
      ],
    },
    {
      title: "JALOFA Couture",
      links: [
        { href: "/boutiques", label: t("Couture sur mesure", "Sartoria su misura") },
        { href: "/inscription?role=pro", label: t("Devenir partenaire", "Diventa partner") },
      ],
    },
    {
      title: t("Aide", "Aiuto"),
      links: [
        { href: "/moov/faq", label: t("Aide et support", "Aiuto e supporto") },
        { href: "/moov/conditions", label: t("Conditions d'utilisation", "Condizioni d'uso") },
        { href: "/moov/confidentialite", label: t("Confidentialité", "Privacy") },
      ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-[#f3eee4]/10 bg-[#000000] text-[#f3eee4]">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-16 pb-12 md:grid-cols-[1.2fr_2fr]">
        <div>
          <Link href="/" aria-label={t("JALOFA — accueil", "JALOFA — home")}>
            <Image
              src="/brand/jalofa-logo-sable.png"
              alt={APP_NAME}
              width={1935}
              height={377}
              className="h-7 w-auto"
            />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#f3eee4]/60">
            {t(
              "Confiez votre colis à un voyageur, en ville ou d'un pays à l'autre.",
              "Affida il tuo pacco a un viaggiatore, in città o da un paese all'altro.",
            )}
          </p>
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
            © {new Date().getFullYear()} {APP_NAME}. {t("Tous droits réservés.", "Tutti i diritti riservati.")}
          </p>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/conditions" className="hover:text-[#f3eee4]">
              {t("Conditions des boutiques", "Condizioni dei negozi")}
            </Link>
            <Link href="/mentions-legales" className="hover:text-[#f3eee4]">
              {t("Mentions légales", "Note legali")}
            </Link>
            <LanguageSwitcher />
          </nav>
        </div>
      </div>
    </footer>
  );
}
