import type { Metadata } from "next";
import { CircleAlert, CircleCheck } from "lucide-react";

// Page de retour après un paiement Bictorys (app Jalofa Logistic).
// Bictorys y renvoie le client : ?id=<envoi>&r=ok|echec
// (successRedirectUrl / errorRedirectUrl, voir supabase/functions/_shared/common.ts
// du projet Logistic). Cette page NE prouve PAS le paiement : seul le webhook
// Bictorys le valide. Elle invite simplement à retourner dans l'app.

export const metadata: Metadata = {
  title: "Paiement — Jalofa Logistic",
  robots: { index: false, follow: false },
};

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

  return (
    <main className="flex min-h-svh items-center justify-center bg-[#111112] px-4 py-12 text-[#fcfcfc]">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1e1e20] p-8 text-center">
        <p className="text-sm font-semibold tracking-[0.3em]">JALOFA</p>

        <div className="mt-8 flex justify-center">
          {ok ? (
            <CircleCheck className="size-14 text-[#ff7d00]" aria-hidden />
          ) : (
            <CircleAlert className="size-14 text-[#e40014]" aria-hidden />
          )}
        </div>

        <h1 className="mt-6 text-2xl font-semibold">
          {ok ? "Paiement envoyé" : "Le paiement n'a pas abouti"}
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-white/70">
          {ok
            ? "Retournez dans l'app Jalofa Logistic. Votre envoi passera à « En attente du livreur » dès que le paiement sera confirmé, en général en quelques secondes."
            : "Retournez dans l'app Jalofa Logistic pour réessayer ou choisir un autre moyen de paiement. Si un montant a quand même été prélevé, il vous sera remboursé automatiquement."}
        </p>

        <a
          href={appLink(id)}
          className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-[#ff7d00] px-6 py-4 text-base font-semibold text-[#111112] transition-opacity hover:opacity-90"
        >
          Retourner dans l&apos;app
        </a>

        <p className="mt-6 text-xs text-white/50">
          Le bouton ne marche pas ? Ouvrez l&apos;app Jalofa Logistic vous-même,
          puis fermez cette page.
        </p>
      </div>
    </main>
  );
}
