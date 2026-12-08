import type { Metadata } from "next";
import { CircleAlert, CircleCheck } from "lucide-react";

import { pickText } from "@/lib/i18n/pick";
import { browserLang } from "@/lib/logistic/browser-lang";

// Page de retour après le formulaire Stripe Connect d'un livreur payé en euros
// (app Jalofa Moov ; Edge Function logistic-stripe-connect du projet Logistic,
// secret LOGISTIC_STRIPE_CONNECT_URL). Stripe y renvoie le livreur :
// ?r=ok (formulaire quitté) ou ?r=expire (lien périmé). Cette page ne prouve
// rien : de retour dans l'app, le serveur relit le compte chez Stripe.
// Langue du téléphone : français, italien ou anglais (08/12/2026).

export const metadata: Metadata = {
  title: "Stripe — Jalofa Moov",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ r?: string }> };

// Ouvre l'app Android (jalofalogistic://app/…) sur « Recevoir mes euros ».
const APP_LINK =
  "intent://app/livreur/compte-bancaire#Intent;scheme=jalofalogistic;package=com.jalofa.logistic;end";

export default async function LogisticStripeReturnPage({ searchParams }: Props) {
  const { r } = await searchParams;
  const ok = r !== "expire";
  const lang = await browserLang();
  const t = pickText(lang);

  return (
    <main lang={lang} className="flex min-h-svh items-center justify-center bg-[#e2dcce] px-4 py-12 text-[#000000]">
      <div className="w-full max-w-md rounded-3xl border border-[#000000]/10 bg-[#ebe6dc] p-8 text-center">
        <p className="text-sm font-semibold tracking-[0.3em]">JALOFA</p>

        <div className="mt-8 flex justify-center">
          {ok ? (
            <CircleCheck className="size-14 text-[#ff7d00]" aria-hidden />
          ) : (
            <CircleAlert className="size-14 text-[#c6373c]" aria-hidden />
          )}
        </div>

        <h1 className="mt-6 text-2xl font-semibold">
          {ok
            ? t("Retournez dans l'app", "Torna nell'app", "Go back to the app")
            : t("Le lien Stripe a expiré", "Il link Stripe è scaduto", "The Stripe link has expired")}
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-[#000000]/70">
          {ok
            ? t(
                "Votre compte Stripe s'affiche dans l'app Jalofa Moov (Recevoir mes euros). Si Stripe demande encore quelque chose, appuyez sur « Continuer sur Stripe ».",
                "Il tuo conto Stripe appare nell'app Jalofa Moov (Ricevere i miei euro). Se Stripe chiede ancora qualcosa, tocca « Continua su Stripe ».",
                "Your Stripe account appears in the Jalofa Moov app (Receive my euros). If Stripe still asks for something, tap “Continue on Stripe”.",
              )
            : t(
                "Retournez dans l'app Jalofa Moov et appuyez de nouveau sur « Continuer sur Stripe » : un nouveau lien s'ouvrira.",
                "Torna nell'app Jalofa Moov e tocca di nuovo « Continua su Stripe »: si aprirà un nuovo link.",
                "Go back to the Jalofa Moov app and tap “Continue on Stripe” again: a new link will open.",
              )}
        </p>

        <a
          href={APP_LINK}
          className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-[#000000] px-6 py-4 text-base font-semibold text-[#f3eee4] transition-opacity hover:opacity-90"
        >
          {t("Retourner dans l'app", "Torna nell'app", "Back to the app")}
        </a>

        <p className="mt-6 text-xs text-[#000000]/50">
          {t(
            "Le bouton ne marche pas ? Ouvrez l'app Jalofa Moov vous-même, puis fermez cette page.",
            "Il pulsante non funziona? Apri tu l'app Jalofa Moov, poi chiudi questa pagina.",
            "Button not working? Open the Jalofa Moov app yourself, then close this page.",
          )}
        </p>
      </div>
    </main>
  );
}
