import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import Link from "@/components/i18n/link";
import { pickText } from "@/lib/i18n/pick";
import { getLocale } from "@/lib/i18n/server";
import {
  getMoovConfig,
  getMoovSections,
  isMoovPageSlug,
  MOOV_PAGES,
  moovPageTitle,
  moovPartHeading,
  type MoovPageSlug,
} from "@/lib/logistic/public-content";

// Conditions, confidentialité, objets interdits et FAQ de l'app Jalofa Moov.
// Le texte vient de la base de l'app (admin → App Jalofa Moov → Textes de
// l'app) : une modification dans l'admin change l'app ET cette page.

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  if (!isMoovPageSlug(page)) return {};
  const locale = await getLocale();
  const title = moovPageTitle(page, locale);
  return {
    title: `${title} — Jalofa Moov`,
    description: pickText(locale)(
      `${title} de l'app Jalofa Moov.`,
      `${title} dell'app Jalofa Moov.`,
      `${title} of the Jalofa Moov app.`,
    ),
  };
}

export default async function MoovTextPage({ params }: Props) {
  const { page } = await params;
  if (!isMoovPageSlug(page)) notFound();
  const locale = await getLocale();
  const t = pickText(locale);
  const def = MOOV_PAGES[page];
  const config = await getMoovConfig();

  const parts = await Promise.all(
    def.parts.map(async (part) => ({
      heading: moovPartHeading(part, locale),
      sections: await getMoovSections(part.key, locale, config),
    })),
  );
  const empty = parts.every((p) => p.sections.length === 0);
  const others = (Object.keys(MOOV_PAGES) as MoovPageSlug[]).filter((s) => s !== page);

  return (
    <div className="bg-[#e2dcce] text-[#000000]">
      <article className="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:pt-14">
        <Link
          href="/moov"
          className="inline-flex items-center gap-1 text-sm text-[#000000]/65 hover:text-[#000000]"
        >
          <ArrowLeft className="size-3.5" /> Jalofa Moov
        </Link>
        <h1 className="mt-6 text-3xl font-semibold sm:text-4xl">{moovPageTitle(page, locale)}</h1>
        <p className="mt-3 text-sm text-[#000000]/55">
          {t(
            "Le même texte que dans l'app Jalofa Moov.",
            "Lo stesso testo dell'app Jalofa Moov.",
            "The same text as in the Jalofa Moov app.",
          )}
        </p>

        {empty ? (
          <p className="mt-10 rounded-2xl border border-[#000000]/15 bg-[#ebe6dc] p-5 text-sm text-[#000000]/70">
            {t(
              "Ce texte est momentanément indisponible. Vous le trouvez aussi dans l'app, page Aide.",
              "Questo testo non è disponibile al momento. Lo trovi anche nell'app, pagina Aiuto.",
              "This text is temporarily unavailable. You can also find it in the app, on the Help page.",
            )}
          </p>
        ) : (
          parts.map((part, i) => (
            <section key={i} className="mt-10">
              {part.heading && parts.length > 1 && (
                <h2 className="mb-5 border-b-2 border-[#ff7d00] pb-3 text-xl font-semibold text-[#000000]">
                  {part.heading}
                </h2>
              )}
              <div className="space-y-6">
                {part.sections.map((s, j) => (
                  <div key={j}>
                    <h3 className="text-base font-medium">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-[#000000]/75">
                      {s.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}

        <nav className="mt-14 border-t border-[#000000]/15 pt-6">
          <p className="mb-3 text-sm text-[#000000]/50">{t("Voir aussi", "Vedi anche", "See also")}</p>
          <ul className="flex flex-wrap gap-2">
            {others.map((slug) => (
              <li key={slug}>
                <Link
                  href={`/moov/${slug}`}
                  className="inline-flex rounded-full border border-[#000000]/20 bg-[#ebe6dc] px-4 py-2 text-sm text-[#000000]/85 hover:border-[#ff7d00] hover:text-[#000000]"
                >
                  {moovPageTitle(slug, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </div>
  );
}
