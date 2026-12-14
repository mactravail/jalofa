import type { Metadata } from "next";
import { Building2, Mail, MessageSquareText } from "lucide-react";

import { BusinessForm } from "@/components/moov-home/business-form";
import { pickText } from "@/lib/i18n/pick";
import { getLocale } from "@/lib/i18n/server";

// « Beaucoup d'envois ? » (propriétaire, 14/12/2026) : formulaire pour les
// entreprises, boutiques, e-commerces et déménagements. La demande est enregistrée
// puis envoyée par e-mail à Jalofa (src/lib/actions/business-request.ts).

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await getLocale());
  return {
    title: t("Entreprises — Jalofa Moov", "Aziende — Jalofa Moov", "Business — Jalofa Moov"),
    description: t(
      "Boutique, e-commerce, entreprise ou déménagement : dites-nous ce que vous voulez envoyer, nous vous répondons.",
      "Negozio, e-commerce, azienda o trasloco: dicci cosa vuoi spedire, ti rispondiamo.",
      "Shop, e-commerce, company or moving: tell us what you want to send and we'll get back to you.",
    ),
  };
}

export default async function BusinessPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const t = pickText(await getLocale());
  const { type } = await searchParams;

  const points = [
    {
      icon: MessageSquareText,
      text: t("Décrivez ce que vous envoyez et à quelle fréquence.", "Descrivi cosa spedisci e con quale frequenza.", "Tell us what you send and how often."),
    },
    {
      icon: Mail,
      text: t("Nous vous répondons par e-mail.", "Ti rispondiamo via e-mail.", "We reply by e-mail."),
    },
    {
      icon: Building2,
      text: t(
        "Ensuite, vos envois se font dans l'app avec un compte Entreprise.",
        "Poi le spedizioni si fanno nell'app con un account Azienda.",
        "Then your parcels are sent in the app with a Business account.",
      ),
    },
  ];

  return (
    <div className="bg-[#141414] text-[#f3eee4]">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:py-24 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div>
          <p className="text-[14px] font-medium text-[#ff7d00]">{t("Professionnels", "Professionisti", "Business")}</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
            {t("Parlons de vos envois", "Parliamo delle tue spedizioni", "Let's talk about your parcels")}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#f3eee4]/70">
            {t(
              "Boutique, e-commerce, entreprise ou déménagement : dites-nous ce dont vous avez besoin.",
              "Negozio, e-commerce, azienda o trasloco: dicci di cosa hai bisogno.",
              "Shop, e-commerce, company or moving: tell us what you need.",
            )}
          </p>
          <ul className="mt-10 space-y-5">
            {points.map((p) => (
              <li key={p.text} className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ff7d00]/12 text-[#ff7d00]">
                  <p.icon className="size-5" strokeWidth={1.6} />
                </span>
                <span className="pt-2.5 text-[15px] leading-relaxed text-[#f3eee4]/85">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <BusinessForm initialKind={type === "moving" || type === "shop" || type === "ecommerce" || type === "company" ? type : undefined} />
      </div>
    </div>
  );
}
