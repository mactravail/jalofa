import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

import Link from "@/components/i18n/link";
import { getLocale } from "@/lib/i18n/server";

// Page exigée par Google Play : comment supprimer son compte Jalofa Moov,
// depuis l'app ou par e-mail (02/12/2026). Texte fixe (la liste des textes
// de l'admin est fermée) ; la même réponse est dans la FAQ de l'app.

const SUPPORT_EMAIL = "mactravail23@gmail.com";

export async function generateMetadata(): Promise<Metadata> {
  const it = (await getLocale()) === "it";
  return {
    title: it ? "Eliminare il mio account — Jalofa Moov" : "Supprimer mon compte — Jalofa Moov",
    description: it
      ? "Come eliminare il tuo account Jalofa Moov e i tuoi dati."
      : "Comment supprimer votre compte Jalofa Moov et vos données.",
  };
}

export default async function DeleteAccountPage() {
  const it = (await getLocale()) === "it";
  const t = (fr: string, itText: string) => (it ? itText : fr);
  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    t("Supprimer mon compte Jalofa Moov", "Eliminare il mio account Jalofa Moov"),
  )}`;

  const sections: { title: string; body: React.ReactNode }[] = [
    {
      title: t("Depuis l'app", "Dall'app"),
      body: t(
        "Ouvrez Jalofa Moov, allez dans Profil → Info et aide → Supprimer mon compte, choisissez une raison et confirmez. La suppression est immédiate.",
        "Apri Jalofa Moov, vai su Profilo → Info e aiuto → Elimina il mio account, scegli un motivo e conferma. L'eliminazione è immediata.",
      ),
    },
    {
      title: t("Sans l'app, par e-mail", "Senza l'app, via e-mail"),
      body: (
        <>
          {t(
            "Écrivez-nous à ",
            "Scrivici a ",
          )}
          <a href={mailto} className="font-medium text-[#000000] underline decoration-[#ff7d00] underline-offset-4">
            {SUPPORT_EMAIL}
          </a>
          {t(
            " depuis l'adresse e-mail de votre compte, avec l'objet « Supprimer mon compte » et votre numéro de téléphone. Nous supprimons le compte sous 30 jours et vous le confirmons par e-mail.",
            " dall'indirizzo e-mail del tuo account, con oggetto «Eliminare il mio account» e il tuo numero di telefono. Eliminiamo l'account entro 30 giorni e te lo confermiamo via e-mail.",
          )}
        </>
      ),
    },
    {
      title: t("Ce qui est supprimé", "Cosa viene eliminato"),
      body: t(
        "Votre profil (nom, téléphone, adresses, photo), vos zones et tarifs de livreur, vos favoris et alertes, votre pièce d'identité, et votre compte de connexion.",
        "Il tuo profilo (nome, telefono, indirizzi, foto), le tue zone e tariffe da corriere, i preferiti e gli avvisi, il tuo documento d'identità e il tuo account di accesso.",
      ),
    },
    {
      title: t("Ce qui peut être gardé", "Cosa può essere conservato"),
      body: t(
        "Les traces des paiements et des versements déjà faits, quand la loi nous oblige à les garder (comptabilité), sans servir à autre chose.",
        "Le tracce dei pagamenti e dei versamenti già effettuati, quando la legge ci obbliga a conservarle (contabilità), senza altri usi.",
      ),
    },
    {
      title: t("Quand ce n'est pas encore possible", "Quando non è ancora possibile"),
      body: t(
        "Tant qu'un envoi est en cours, qu'un remboursement n'est pas terminé, ou que de l'argent attend d'être versé sur votre compte de livreur. Terminez-les d'abord, ou écrivez-nous.",
        "Finché una spedizione è in corso, un rimborso non è concluso o del denaro attende di essere versato sul tuo account da corriere. Concludili prima, oppure scrivici.",
      ),
    },
  ];

  return (
    <div className="bg-[#e2dcce] text-[#000000]">
      <article className="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:pt-14">
        <Link
          href="/moov"
          className="inline-flex items-center gap-1 text-sm text-[#000000]/65 hover:text-[#000000]"
        >
          <ArrowLeft className="size-3.5" /> Jalofa Moov
        </Link>
        <h1 className="mt-6 text-3xl font-semibold sm:text-4xl">
          {t("Supprimer mon compte", "Eliminare il mio account")}
        </h1>
        <p className="mt-3 text-sm text-[#000000]/55">
          {t(
            "Vous pouvez supprimer votre compte Jalofa Moov et vos données à tout moment.",
            "Puoi eliminare il tuo account Jalofa Moov e i tuoi dati in qualsiasi momento.",
          )}
        </p>

        <div className="mt-10 space-y-6">
          {sections.map((s, i) => (
            <div key={i}>
              <h2 className="text-base font-medium">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#000000]/75">{s.body}</p>
            </div>
          ))}
        </div>

        <nav className="mt-14 border-t border-[#000000]/15 pt-6">
          <ul className="flex flex-wrap gap-2">
            {[
              ["/moov/confidentialite", t("Confidentialité", "Privacy")],
              ["/moov/faq", t("Questions fréquentes", "Domande frequenti")],
            ].map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex rounded-full border border-[#000000]/20 bg-[#ebe6dc] px-4 py-2 text-sm text-[#000000]/85 hover:border-[#ff7d00] hover:text-[#000000]"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </div>
  );
}
