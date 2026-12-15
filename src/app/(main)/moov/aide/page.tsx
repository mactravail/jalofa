import type { Metadata } from "next";
import { ArrowRight, ChevronDown } from "lucide-react";

import Link from "@/components/i18n/link";
import { pickText } from "@/lib/i18n/pick";
import { getLocale } from "@/lib/i18n/server";
import { moovHelp, type HelpItem } from "@/lib/logistic/help-content";
import { getMoovConfig } from "@/lib/logistic/public-content";

// Centre d'aide Jalofa Moov (15/12/2026, demande du propriétaire : une page qui
// fait le point sur tout ce que fait le service). Textes : help-content.ts.
// Questions repliées (<details>, sans JavaScript), sommaire fixe sur ordinateur.
// L'adresse du support vient des Réglages de l'admin.

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await getLocale());
  return {
    title: t("Aide — Jalofa Moov", "Aiuto — Jalofa Moov", "Help — Jalofa Moov"),
    description: t(
      "Envoyer un colis, publier une annonce, payer, suivre la livraison, porter des colis et être payé : tout Jalofa Moov expliqué.",
      "Spedire un pacco, pubblicare un annuncio, pagare, seguire la consegna, portare pacchi ed essere pagati: tutto Jalofa Moov spiegato.",
      "Sending a parcel, posting a listing, paying, tracking, carrying parcels and getting paid: all of Jalofa Moov explained.",
    ),
  };
}

export default async function MoovHelpPage() {
  const locale = await getLocale();
  const t = pickText(locale);
  const config = await getMoovConfig();
  const groups = moovHelp(locale, config);

  return (
    <div className="bg-[#141414] text-[#f3eee4]">
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-24 sm:pt-24">
        <h1 className="text-4xl font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
          {t("Comment pouvons-nous vous aider ?", "Come possiamo aiutarti?", "How can we help?")}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#f3eee4]/70">
          {t(
            "Tout Jalofa Moov, expliqué simplement.",
            "Tutto Jalofa Moov, spiegato in modo semplice.",
            "All of Jalofa Moov, simply explained.",
          )}
        </p>

        <div className="mt-12 lg:mt-16 lg:grid lg:grid-cols-[13rem_1fr] lg:gap-16">
          <nav aria-label={t("Sommaire", "Sommario", "Contents")} className="lg:sticky lg:top-28 lg:self-start">
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {groups.map((g) => (
                <li key={g.id}>
                  <a
                    href={`#${g.id}`}
                    className="block rounded-full border border-[#f3eee4]/20 px-4 py-2 text-[15px] text-[#f3eee4]/85 transition-colors hover:text-[#ff7d00] lg:border-0 lg:px-0 lg:py-1.5"
                  >
                    {g.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-14 space-y-16 lg:mt-0">
            {groups.map((g) => (
              <section key={g.id} id={g.id} className="scroll-mt-28">
                <h2 className="text-2xl font-semibold sm:text-3xl">{g.title}</h2>
                <div className="mt-5 border-t border-[#f3eee4]/15">
                  {g.items.map((item) => (
                    <Question key={item.q} item={item} />
                  ))}
                </div>
              </section>
            ))}

            <section id="contact" className="scroll-mt-28 rounded-2xl bg-[#e2dcce] p-7 text-[#000000] sm:p-10">
              <h2 className="text-2xl font-semibold">
                {t("Vous n'avez pas trouvé ?", "Non hai trovato la risposta?", "Didn't find your answer?")}
              </h2>
              <p className="mt-3 max-w-lg text-[16px] leading-relaxed text-[#000000]/75">
                {t(
                  "Pour un envoi en cours, utilisez « Signaler un problème » dans l'app. Pour le reste, écrivez-nous.",
                  "Per una spedizione in corso, usa «Segnala un problema» nell'app. Per il resto, scrivici.",
                  "For a shipment in progress, use “Report a problem” in the app. For anything else, write to us.",
                )}
              </p>
              {config.supportEmail && (
                <a
                  href={`mailto:${config.supportEmail}`}
                  className="mt-6 inline-flex max-w-full rounded-full bg-[#000000] px-6 py-3 text-[15px] font-semibold break-all text-[#f3eee4] transition-opacity hover:opacity-85"
                >
                  {config.supportEmail}
                </a>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function Question({ item }: { item: HelpItem }) {
  return (
    <details className="group border-b border-[#f3eee4]/15">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 transition-colors hover:text-[#ff7d00] [&::-webkit-details-marker]:hidden">
        <h3 className="text-[17px] font-medium">{item.q}</h3>
        <ChevronDown aria-hidden className="size-5 shrink-0 text-[#ff7d00] transition-transform group-open:rotate-180" />
      </summary>
      <div className="max-w-2xl space-y-4 pb-7 text-[16px] leading-relaxed text-[#f3eee4]/75">
        {item.steps && (
          <ol className="list-decimal space-y-2 pl-5 marker:text-[#ff7d00]">
            {item.steps.map((s) => (
              <li key={s} className="pl-1">
                {s}
              </li>
            ))}
          </ol>
        )}
        {item.list && (
          <ul className="list-disc space-y-2 pl-5 marker:text-[#ff7d00]">
            {item.list.map((s) => (
              <li key={s} className="pl-1">
                {s}
              </li>
            ))}
          </ul>
        )}
        {item.a?.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {item.link && (
          <Link
            href={item.link.href}
            className="inline-flex items-center gap-1.5 text-[#f3eee4] underline decoration-[#ff7d00] underline-offset-4"
          >
            {item.link.label}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
    </details>
  );
}
