import type { Metadata } from "next";
import { Gift, Package, UserPlus } from "lucide-react";

import { pickText } from "@/lib/i18n/pick";
import { browserLang } from "@/lib/logistic/browser-lang";
import { getMoovConfig } from "@/lib/logistic/public-content";
import { CopyCodeButton } from "./copy-code-button";

// Page du lien de parrainage de l'app Jalofa Moov :
//   https://jalofa.com/logistic/parrainage?code=K7M2QX
// (lib/features/referral/domain/referral.dart du projet Logistic).
// Elle montre le code du parrain et renvoie vers l'app. Elle n'enregistre
// rien : l'invité saisit le code dans le champ « Code de parrainage »
// de l'inscription, et c'est le serveur qui le vérifie.

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await browserLang());
  return {
    title: t("Invitation — Jalofa Moov", "Invito — Jalofa Moov", "Invitation — Jalofa Moov"),
    description: t(
      "Un ami vous invite sur Jalofa Moov : envoyez vos colis avec des livreurs et des voyageurs, au Sénégal et en Europe.",
      "Un amico ti invita su Jalofa Moov: spedisci i tuoi pacchi con corrieri e viaggiatori, in Senegal e in Europa.",
      "A friend invites you to Jalofa Moov: send your parcels with couriers and travellers, in Senegal and in Europe.",
    ),
    robots: { index: false, follow: false },
  };
}

type Props = {
  searchParams: Promise<{ code?: string | string[] }>;
};

// Même format que le serveur (logistic_referral_codes.code) : 6 caractères
// A-Z et 2-9. Espaces et tirets tolérés, comme à la saisie dans l'app.
function cleanCode(raw?: string | string[]): string | null {
  const v = (Array.isArray(raw) ? raw[0] : raw) ?? "";
  const code = v.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return /^[A-Z2-9]{6}$/.test(code) ? code : null;
}

export default async function LogisticReferralPage({ searchParams }: Props) {
  const { code: raw } = await searchParams;
  const code = cleanCode(raw);
  // Français, italien ou anglais selon la langue du téléphone (comme l'app).
  const lang = await browserLang();
  const t = pickText(lang);
  // Lien Play Store (LOGISTIC_PLAY_STORE_URL dans Vercel) et lien App Store
  // (ios_store_url des réglages, posé le 09/12/2026) ; un lien qui manque :
  // « Bientôt sur … ».
  const config = await getMoovConfig();
  const stores = [
    { name: "App Store", href: config.appStoreUrl },
    { name: "Google Play", href: config.storeUrl },
  ];

  const steps = [
    {
      icon: Package,
      text: t(
        "Installez l'app Jalofa Moov.",
        "Installa l'app Jalofa Moov.",
        "Install the Jalofa Moov app.",
      ),
    },
    {
      icon: UserPlus,
      text: code
        ? t(
            "Créez votre compte et saisissez ce code dans « Code de parrainage ».",
            "Crea il tuo account e inserisci questo codice in « Codice invito ».",
            "Create your account and enter this code in “Referral code”.",
          )
        : t(
            "Créez votre compte et saisissez le code de votre ami dans « Code de parrainage ».",
            "Crea il tuo account e inserisci il codice del tuo amico in « Codice invito ».",
            "Create your account and enter your friend's code in “Referral code”.",
          ),
    },
    {
      icon: Gift,
      text: t(
        "Après votre première livraison terminée, votre ami reçoit sa récompense.",
        "Dopo la tua prima consegna completata, il tuo amico riceve il suo premio.",
        "After your first completed delivery, your friend gets their reward.",
      ),
    },
  ];

  return (
    <main lang={lang} className="flex min-h-svh items-center justify-center bg-[#e2dcce] px-4 py-12 text-[#000000]">
      <div className="w-full max-w-md rounded-3xl border border-[#000000]/10 bg-[#ebe6dc] p-8 text-center">
        <p className="text-sm font-semibold tracking-[0.3em]">JALOFA</p>

        <h1 className="mt-8 text-2xl font-semibold">
          {t(
            "Un ami vous invite sur Jalofa Moov",
            "Un amico ti invita su Jalofa Moov",
            "A friend invites you to Jalofa Moov",
          )}
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-[#000000]/70">
          {t(
            "Envoyez vos colis avec des livreurs et des voyageurs qui ont de la place dans leur valise, en ville ou d'un pays à l'autre. Vous payez dans l'app.",
            "Spedisci i tuoi pacchi con corrieri e viaggiatori che hanno spazio in valigia, in città o da un paese all'altro. Paghi nell'app.",
            "Send your parcels with couriers and travellers who have room in their suitcase, across town or from one country to another. You pay in the app.",
          )}
        </p>

        {code ? (
          <div className="mt-8 rounded-2xl border border-[#ff7d00]/50 bg-[#ff7d00]/10 px-4 py-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#000000]/60">
              {t("Code de parrainage", "Codice invito", "Referral code")}
            </p>
            <p className="mt-2 font-mono text-4xl font-semibold tracking-[0.25em] text-[#000000]">
              {code}
            </p>
            <CopyCodeButton
              code={code}
              label={t("Copier le code", "Copia il codice", "Copy the code")}
              copiedLabel={t("Code copié", "Codice copiato", "Code copied")}
            />
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-[#000000]/15 px-4 py-4 text-sm text-[#000000]/70">
            {t(
              "Ce lien ne contient pas de code valide. Demandez à votre ami de vous renvoyer son code : il le trouve dans l'app, page « Inviter un ami ».",
              "Questo link non contiene un codice valido. Chiedi al tuo amico di rimandarti il suo codice: lo trova nell'app, pagina « Invita un amico ».",
              "This link does not contain a valid code. Ask your friend to send you their code again: they can find it in the app, on the “Invite a friend” page.",
            )}
          </p>
        )}

        <ol className="mt-8 space-y-4 text-left">
          {steps.map(({ icon: Icon, text }, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#000000]">
                <Icon className="size-4 text-[#ff7d00]" aria-hidden />
              </span>
              <span className="pt-2 text-sm leading-relaxed text-[#000000]/80">{text}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 space-y-3">
          {stores.map(({ name, href }) =>
            href ? (
              <a
                key={name}
                href={href}
                className="flex w-full items-center justify-center rounded-full bg-[#000000] px-6 py-4 text-base font-semibold text-[#f3eee4] transition-opacity hover:opacity-90"
              >
                {t(`Télécharger sur ${name}`, `Scarica su ${name}`, `Download on ${name}`)}
              </a>
            ) : (
              <p
                key={name}
                className="flex w-full items-center justify-center rounded-full border border-[#000000]/25 px-6 py-4 text-base font-semibold text-[#000000]/70"
              >
                {t(`Bientôt sur ${name}`, `Presto su ${name}`, `Coming soon on ${name}`)}
              </p>
            ),
          )}
        </div>

        <a href={lang === "fr" ? "/moov" : `/${lang}/moov`} className="mt-4 inline-block text-sm text-[#000000] underline decoration-[#ff7d00] underline-offset-4">
          {t("Découvrir l'app Jalofa Moov", "Scopri l'app Jalofa Moov", "Discover the Jalofa Moov app")}
        </a>

        <p className="mt-6 text-xs text-[#000000]/50">
          {t(
            "Déjà inscrit ? Le code peut encore être saisi dans l'app (Profil → Inviter un ami) tant que vous n'avez fait aucune livraison.",
            "Già iscritto? Puoi ancora inserire il codice nell'app (Profilo → Invita un amico) finché non hai fatto nessuna consegna.",
            "Already signed up? You can still enter the code in the app (Profile → Invite a friend) as long as you have not made any delivery.",
          )}
        </p>
      </div>
    </main>
  );
}
