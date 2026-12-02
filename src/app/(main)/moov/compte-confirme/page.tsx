import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

import Link from "@/components/i18n/link";
import { getLocale } from "@/lib/i18n/server";

// Arrivée du lien de confirmation d'adresse des inscriptions faites dans
// l'app Jalofa Moov (02/12/2026) : voir src/app/auth/confirm/route.ts.
// Avant, la personne tombait sur « Mot de passe oublié » alors que son
// adresse était bien confirmée.

export const metadata: Metadata = {
  title: "Jalofa Moov",
  robots: { index: false },
};

export default async function AccountConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const it = (await getLocale()) === "it";
  const t = (fr: string, itText: string) => (it ? itText : fr);
  const failed = (await searchParams).erreur === "lien";

  return (
    <div className="bg-[#e2dcce] text-[#000000]">
      <article className="mx-auto max-w-xl px-4 pt-10 pb-20 sm:pt-14">
        <Link
          href="/moov"
          className="inline-flex items-center gap-1 text-sm text-[#000000]/65 hover:text-[#000000]"
        >
          <ArrowLeft className="size-3.5" /> Jalofa Moov
        </Link>

        {failed ? (
          <>
            <h1 className="mt-6 text-3xl font-semibold sm:text-4xl">
              {t("Lien expiré", "Link scaduto")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#000000]/75">
              {t(
                "Ce lien n'est plus valable. Essayez d'abord de vous connecter dans l'app : votre adresse est peut-être déjà confirmée.",
                "Questo link non è più valido. Prova prima ad accedere nell'app: il tuo indirizzo potrebbe essere già confermato.",
              )}
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#000000]/75">
              {t(
                "Sinon, refaites l'inscription dans l'app avec la même adresse e-mail : un nouveau lien vous sera envoyé.",
                "Altrimenti, rifai la registrazione nell'app con lo stesso indirizzo e-mail: ti invieremo un nuovo link.",
              )}
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-6 text-3xl font-semibold sm:text-4xl">
              {t("Adresse confirmée", "Indirizzo confermato")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#000000]/75">
              {t(
                "Votre compte Jalofa Moov est prêt. Retournez dans l'app et connectez-vous avec votre e-mail et votre mot de passe.",
                "Il tuo account Jalofa Moov è pronto. Torna nell'app e accedi con la tua e-mail e la tua password.",
              )}
            </p>
          </>
        )}
      </article>
    </div>
  );
}
