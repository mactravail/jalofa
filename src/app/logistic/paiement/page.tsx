import type { Metadata } from "next";
import { CircleAlert, CircleCheck } from "lucide-react";

import { pickText } from "@/lib/i18n/pick";
import { browserLang } from "@/lib/logistic/browser-lang";

// Page de retour après un paiement Bictorys (app Jalofa Moov).
// Bictorys y renvoie le client : ?id=<envoi>&r=ok|echec
// (successRedirectUrl / errorRedirectUrl, voir supabase/functions/_shared/common.ts
// du projet Logistic). Cette page NE prouve PAS le paiement : seul le webhook
// Bictorys le valide. Elle invite simplement à retourner dans l'app.
// Langue du téléphone : français, italien ou anglais (08/12/2026).

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await browserLang());
  return {
    title: t("Paiement — Jalofa Moov", "Pagamento — Jalofa Moov", "Payment — Jalofa Moov"),
    robots: { index: false, follow: false },
  };
}

type Props = {
  searchParams: Promise<{ r?: string; id?: string }>;
};

// Ouvre l'app Android (jalofalogistic://app/…, déclaré dans son
// AndroidManifest) sur le suivi de l'envoi. Lien « intent: » de Chrome :
// le paquet est imposé, et si l'app n'est pas installée Android propose le Play Store.
const APP_PACKAGE = "com.jalofa.logistic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function appLink(deliveryId?: string): string {
  const path = deliveryId && UUID.test(deliveryId) ? `envoi/suivi/${deliveryId}` : "envoi";
  return `intent://app/${path}#Intent;scheme=jalofalogistic;package=${APP_PACKAGE};end`;
}

export default async function LogisticPaymentReturnPage({ searchParams }: Props) {
  const { r, id } = await searchParams;
  const ok = r === "ok";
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
            ? t("Paiement envoyé", "Pagamento inviato", "Payment sent")
            : t("Le paiement n'a pas abouti", "Il pagamento non è andato a buon fine", "The payment did not go through")}
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-[#000000]/70">
          {ok
            ? t(
                "Retournez dans l'app Jalofa Moov. Votre envoi sera confirmé dès que le paiement sera reçu, en général en quelques secondes.",
                "Torna nell'app Jalofa Moov. La tua spedizione sarà confermata appena il pagamento sarà ricevuto, di solito in pochi secondi.",
                "Go back to the Jalofa Moov app. Your shipment will be confirmed as soon as the payment is received, usually within a few seconds.",
              )
            : t(
                "Retournez dans l'app Jalofa Moov pour réessayer ou choisir un autre moyen de paiement. Si un montant a quand même été prélevé, il vous sera remboursé automatiquement.",
                "Torna nell'app Jalofa Moov per riprovare o scegliere un altro metodo di pagamento. Se è stato comunque addebitato un importo, ti sarà rimborsato automaticamente.",
                "Go back to the Jalofa Moov app to try again or choose another payment method. If an amount was taken anyway, it will be refunded to you automatically.",
              )}
        </p>

        <a
          href={appLink(id)}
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
