import Link from "@/components/i18n/link";

import { PaymentLogos } from "@/components/payment-logos";
import { SupportContact } from "@/components/support-contact";
import { Wordmark } from "@/components/wordmark";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { FOOTER_LEGAL_LINKS, FOOTER_LINKS, FOOTER_MOOV_LINKS, type NavLink } from "@/lib/nav";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

const TIKTOK_URL = "https://www.tiktok.com/@jalofa_afrique";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.1z" />
    </svg>
  );
}

/** Une colonne de liens du pied de page. */
function FooterColumn({ title, links, t }: { title: string; links: NavLink[]; t: (s: string) => string }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-neutral-100">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="transition-colors hover:text-[#ff7d00]">
              {t(link.label)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Mise en page (27/11/2026) : à gauche la marque (logo, slogan, contact,
// TikTok) dans une colonne large, pour que l'e-mail ne soit plus coupé ;
// à droite quatre colonnes de liens de même largeur ; le paiement montré par
// ses logos ; en bas, une seule barre (droits, pages légales, langue).
export async function SiteFooter() {
  const t = await getT();
  const accountLinks: NavLink[] = [
    { href: "/connexion", label: "Connexion" },
    { href: "/inscription", label: "Créer un compte" },
    { href: "/inscription?role=pro", label: "Devenir tailleur" },
  ];

  return (
    <footer className="mt-auto bg-neutral-950 text-neutral-100">
      {/* Filet orange en tête du pied de page */}
      <div aria-hidden className="h-px bg-gradient-to-r from-transparent via-[#ff7d00]/60 to-transparent" />

      <div className="mx-auto grid max-w-6xl gap-12 px-4 pt-14 pb-12 lg:grid-cols-12 lg:gap-8">
        {/* Marque + contact */}
        <div className="lg:col-span-4 lg:pr-8">
          <Link
            href="/"
            aria-label={t("JALOFA — accueil")}
            className="flex w-full items-center sm:inline-flex sm:w-auto"
          >
            <Wordmark spread className="sm:hidden" />
            <Wordmark className="hidden sm:inline-block" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
            {t(APP_TAGLINE)}. {t("Fabriqué en Afrique.")}
          </p>

          <div className="mt-8">
            <h3 className="text-sm font-medium text-neutral-100">{t("Contact")}</h3>
            <SupportContact className="mt-3 gap-2 text-sm text-neutral-400 [&_a]:break-normal [&_a]:no-underline [&_a]:transition-colors [&_a:hover]:text-[#ff7d00]" />
          </div>

          <a
            href={TIKTOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("Suivez-nous sur TikTok")}
            title={t("Suivez-nous sur TikTok")}
            className="mt-6 inline-grid size-10 place-items-center rounded-full border border-white/15 text-neutral-200 transition-colors hover:border-[#ff7d00] hover:text-[#ff7d00]"
          >
            <TikTokIcon className="size-4" />
          </a>
        </div>

        {/* Liens */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:col-span-8">
          <FooterColumn title={t("Explorer")} links={FOOTER_LINKS} t={t} />
          <FooterColumn title={t("Compte")} links={accountLinks} t={t} />
          <FooterColumn title={t("App Jalofa Moov")} links={FOOTER_MOOV_LINKS} t={t} />

          {/* Moyens de paiement : les logos seuls, sans texte. */}
          <PaymentLogos className="content-start justify-start" extra={["Visa", "Mastercard"]} />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-6 text-xs text-neutral-500 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {APP_NAME}. {t("Tous droits réservés.")}
          </p>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {FOOTER_LEGAL_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-neutral-200">
                {t(link.label)}
              </Link>
            ))}
            <LanguageSwitcher />
          </nav>
        </div>
      </div>
    </footer>
  );
}
