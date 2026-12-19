import type { Metadata } from "next";

import { CookieChoice } from "@/components/cookie-choice";
import Link from "@/components/i18n/link";
import { pickText, type PickText } from "@/lib/i18n/pick";
import { getLocale } from "@/lib/i18n/server";
import { META_PIXEL_ENABLED } from "@/lib/meta-pixel";

// Cookies et traceurs du site jalofa.com (14/12/2026) : ce que le site garde
// dans le navigateur, pourquoi, combien de temps, et le choix du visiteur.
// À tenir à jour si un cookie ou un outil de mesure est ajouté.

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await getLocale());
  return {
    title: t("Cookies", "Cookie", "Cookies"),
    description: t(
      "Les cookies du site Jalofa : ce que nous recueillons, pourquoi, et votre choix.",
      "I cookie del sito Jalofa: cosa raccogliamo, perché, e la tua scelta.",
      "Cookies on the Jalofa website: what we collect, why, and your choice.",
    ),
  };
}

type Row = { name: string; what: string; why: string; how_long: string };

function necessary(t: PickText): Row[] {
  return [
    {
      name: "sb-…-auth-token",
      what: t("Cookie de connexion", "Cookie di accesso", "Login cookie"),
      why: t(
        "Vous garder connecté d'une page à l'autre, et protéger votre compte.",
        "Mantenerti connesso da una pagina all'altra e proteggere il tuo account.",
        "Keep you logged in from page to page, and protect your account.",
      ),
      how_long: t("Jusqu'à la déconnexion", "Fino alla disconnessione", "Until you log out"),
    },
    {
      name: "jalofa_lang",
      what: t("Cookie de langue", "Cookie della lingua", "Language cookie"),
      why: t(
        "Retenir la langue choisie (français, italien, anglais).",
        "Ricordare la lingua scelta (francese, italiano, inglese).",
        "Remember the language you chose (French, Italian, English).",
      ),
      how_long: t("1 an", "1 anno", "1 year"),
    },
    {
      name: "nataal.cart.v1",
      what: t("Stockage du navigateur", "Memoria del browser", "Browser storage"),
      why: t(
        "Garder votre panier pendant vos achats.",
        "Conservare il tuo carrello durante gli acquisti.",
        "Keep your cart while you shop.",
      ),
      how_long: t("Jusqu'à la commande ou au vidage du panier", "Fino all'ordine o allo svuotamento del carrello", "Until you order or empty the cart"),
    },
    {
      name: "jalofa:draft:…, jalofa:pending-outfit",
      what: t("Stockage du navigateur", "Memoria del browser", "Browser storage"),
      why: t(
        "Ne pas perdre un formulaire ou une commande sur mesure en cours si la page se ferme.",
        "Non perdere un modulo o un ordine su misura in corso se la pagina si chiude.",
        "Not lose a form or a made-to-measure order in progress if the page closes.",
      ),
      how_long: t("Jusqu'à l'envoi", "Fino all'invio", "Until sent"),
    },
    {
      name: "jalofa-consent",
      what: t("Stockage du navigateur", "Memoria del browser", "Browser storage"),
      why: t("Retenir votre choix sur les cookies.", "Ricordare la tua scelta sui cookie.", "Remember your cookie choice."),
      how_long: t("6 mois", "6 mesi", "6 months"),
    },
  ];
}

function audience(t: PickText): Row[] {
  return [
    {
      name: "jalofa-vid, jalofa-sid",
      what: t(
        "Identifiant tiré au hasard (stockage du navigateur)",
        "Identificativo casuale (memoria del browser)",
        "Random identifier (browser storage)",
      ),
      why: t(
        "Compter les visiteurs et les visites sans savoir qui vous êtes.",
        "Contare visitatori e visite senza sapere chi sei.",
        "Count visitors and visits without knowing who you are.",
      ),
      how_long: t(
        "jalofa-vid : jusqu'à un refus ou l'effacement des données du site ; jalofa-sid : jusqu'à la fermeture de l'onglet",
        "jalofa-vid: fino a un rifiuto o alla cancellazione dei dati del sito; jalofa-sid: fino alla chiusura della scheda",
        "jalofa-vid: until you decline or clear the site's data; jalofa-sid: until the tab is closed",
      ),
    },
  ];
}

function Table({ rows, t }: { rows: Row[]; t: PickText }) {
  return (
    <ul className="mt-4 space-y-3">
      {rows.map((r) => (
        <li key={r.name} className="rounded-2xl border border-[#000000]/15 bg-[#ebe6dc] p-4 text-sm">
          <p className="font-mono text-xs text-[#000000]/60">{r.name}</p>
          <p className="mt-1 font-medium">{r.what}</p>
          <p className="mt-2 leading-relaxed text-[#000000]/75">
            <span className="text-[#000000]/55">{t("Pourquoi : ", "Perché: ", "Why: ")}</span>
            {r.why}
          </p>
          <p className="mt-1 leading-relaxed text-[#000000]/75">
            <span className="text-[#000000]/55">{t("Durée : ", "Durata: ", "Duration: ")}</span>
            {r.how_long}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default async function CookiesPage() {
  const locale = await getLocale();
  const t = pickText(locale);
  // La politique du site (Couture) n'existe qu'en français et en italien.
  const privacyHref = locale === "en" ? "/moov/confidentialite" : "/confidentialite";

  return (
    <div className="bg-[#e2dcce] text-[#000000]">
      <article className="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:pt-14">
        <h1 className="text-3xl font-semibold sm:text-4xl">{t("Cookies", "Cookie", "Cookies")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#000000]/65">
          {META_PIXEL_ENABLED
            ? t(
                "Un cookie est un petit fichier que le site range dans votre navigateur. Voici tout ce que jalofa.com y garde, et pourquoi. Un seul outil d'une autre entreprise, et seulement si vous acceptez : le pixel de Meta, pour mesurer nos publicités.",
                "Un cookie è un piccolo file che il sito salva nel tuo browser. Ecco tutto quello che jalofa.com vi conserva, e perché. Un solo strumento di un'altra azienda, e solo se accetti: il pixel di Meta, per misurare le nostre pubblicità.",
                "A cookie is a small file the site stores in your browser. Here is everything jalofa.com keeps there, and why. Only one tool from another company, and only if you accept: the Meta pixel, to measure our ads.",
              )
            : t(
                "Un cookie est un petit fichier que le site range dans votre navigateur. Voici tout ce que jalofa.com y garde, et pourquoi. Pas de publicité, pas de réseau social, aucun outil d'une autre entreprise.",
                "Un cookie è un piccolo file che il sito salva nel tuo browser. Ecco tutto quello che jalofa.com vi conserva, e perché. Niente pubblicità, niente social network, nessuno strumento di altre aziende.",
                "A cookie is a small file the site stores in your browser. Here is everything jalofa.com keeps there, and why. No advertising, no social networks, no tools from other companies.",
              )}
        </p>

        <section className="mt-10">
          <h2 className="text-lg font-medium">{t("Votre choix", "La tua scelta", "Your choice")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#000000]/75">
            {t(
              "Les cookies nécessaires restent actifs : sans eux, le site ne marche pas. La mesure d'audience ne démarre que si vous l'acceptez. Vous pouvez changer d'avis ici à tout moment.",
              "I cookie necessari restano attivi: senza di loro il sito non funziona. La misurazione delle visite parte solo se la accetti. Puoi cambiare idea qui in qualsiasi momento.",
              "Necessary cookies stay on: without them the site does not work. Visit measurement only starts if you accept it. You can change your mind here at any time.",
            )}
          </p>
          <div className="mt-4">
            <CookieChoice />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-medium">
            {t("Nécessaires (toujours actifs)", "Necessari (sempre attivi)", "Necessary (always on)")}
          </h2>
          <Table rows={necessary(t)} t={t} />
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-medium">
            {t(
              "Mesure d'audience (seulement si vous acceptez)",
              "Misurazione delle visite (solo se accetti)",
              "Visit measurement (only if you accept)",
            )}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#000000]/75">
            {t(
              "Pour chaque page ouverte, nous recueillons : l'adresse de la page, le site d'où vous venez (son nom seulement, par exemple google.com), le type d'appareil (téléphone, tablette ou ordinateur), le pays (déduit de la connexion, l'adresse IP n'est pas gardée) et le temps passé sur la page. Pourquoi : savoir quelles pages servent, d'où viennent les visiteurs, et améliorer le site. Ces chiffres restent chez Jalofa, sur nos propres serveurs : ils ne sont ni vendus, ni partagés, ni utilisés pour de la publicité, et sont effacés après 13 mois. Les personnes connectées à l'administration ou à un espace professionnel ne sont pas comptées.",
              "Per ogni pagina aperta raccogliamo: l'indirizzo della pagina, il sito da cui arrivi (solo il nome, per esempio google.com), il tipo di dispositivo (telefono, tablet o computer), il paese (dedotto dalla connessione, l'indirizzo IP non viene conservato) e il tempo passato sulla pagina. Perché: sapere quali pagine servono, da dove arrivano i visitatori, e migliorare il sito. Questi numeri restano a Jalofa, sui nostri server: non sono venduti, né condivisi, né usati per la pubblicità, e vengono cancellati dopo 13 mesi. Chi accede all'amministrazione o a uno spazio professionale non viene contato.",
              "For each page you open, we collect: the page address, the site you came from (its name only, for example google.com), the type of device (phone, tablet or computer), the country (taken from the connection; the IP address is not kept) and the time spent on the page. Why: to know which pages are useful, where visitors come from, and to improve the site. These figures stay with Jalofa, on our own servers: they are not sold, shared or used for advertising, and are deleted after 13 months. People logged in to the admin or to a professional space are not counted.",
            )}
          </p>
          <Table rows={audience(t)} t={t} />
        </section>

        {META_PIXEL_ENABLED && (
          <section className="mt-12">
            <h2 className="text-lg font-medium">
              {t(
                "Publicités Facebook et Instagram (seulement si vous acceptez)",
                "Pubblicità su Facebook e Instagram (solo se accetti)",
                "Facebook and Instagram ads (only if you accept)",
              )}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#000000]/75">
              {t(
                "Nous utilisons le pixel de Meta Platforms (Facebook, Instagram). Il envoie à Meta les pages ouvertes, les clics vers Google Play ou l'App Store, et la fin d'une inscription « Porter des colis » ou d'une demande professionnelle (sans votre nom, e-mail ni téléphone). Pourquoi : savoir si nos publicités amènent des visiteurs et des inscriptions, et les montrer aux bonnes personnes. Meta reçoit aussi votre adresse IP et le navigateur utilisé, et peut relier ces données à votre compte Facebook ou Instagram selon sa propre politique ; il peut les traiter hors de l'Union européenne. Jamais dans l'administration ni les espaces professionnels. Si vous refusez, ou retirez votre accord ci-dessus, plus rien n'est envoyé.",
                "Usiamo il pixel di Meta Platforms (Facebook, Instagram). Invia a Meta le pagine aperte, i clic verso Google Play o l'App Store, e la conclusione di un'iscrizione « Porta pacchi » o di una richiesta professionale (senza nome, e-mail né telefono). Perché: sapere se le nostre pubblicità portano visitatori e iscrizioni, e mostrarle alle persone giuste. Meta riceve anche il tuo indirizzo IP e il browser usato, e può collegare questi dati al tuo account Facebook o Instagram secondo la sua politica; può trattarli fuori dall'Unione europea. Mai nell'amministrazione né negli spazi professionali. Se rifiuti, o ritiri il consenso qui sopra, non viene più inviato nulla.",
                "We use the pixel from Meta Platforms (Facebook, Instagram). It sends Meta the pages you open, clicks to Google Play or the App Store, and the completion of a courier sign-up or a business request (without your name, email or phone). Why: to know whether our ads bring visitors and sign-ups, and to show them to the right people. Meta also receives your IP address and browser, and may link this data to your Facebook or Instagram account under its own policy; it may process it outside the European Union. Never in the admin or professional spaces. If you decline, or withdraw your consent above, nothing more is sent.",
              )}
            </p>
            <Table
              rows={[
                {
                  name: "_fbp, _fbc",
                  what: t("Cookies de Meta", "Cookie di Meta", "Meta cookies"),
                  why: t(
                    "Reconnaître le navigateur et la publicité d'où vous venez.",
                    "Riconoscere il browser e la pubblicità da cui arrivi.",
                    "Recognise the browser and the ad you came from.",
                  ),
                  how_long: t("3 mois", "3 mesi", "3 months"),
                },
              ]}
              t={t}
            />
          </section>
        )}

        <section className="mt-12">
          <h2 className="text-lg font-medium">{t("Paiement", "Pagamento", "Payment")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#000000]/75">
            {t(
              "Quand vous payez, vous passez sur la page de notre prestataire de paiement (Stripe ou Bictorys). Ses cookies servent au paiement et à la lutte contre la fraude ; ils relèvent de sa propre politique.",
              "Quando paghi, passi sulla pagina del nostro fornitore di pagamento (Stripe o Bictorys). I suoi cookie servono al pagamento e alla lotta contro le frodi; seguono la sua politica.",
              "When you pay, you go to our payment provider's page (Stripe or Bictorys). Its cookies are used for payment and fraud prevention; they follow its own policy.",
            )}
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-medium">{t("Vos données", "I tuoi dati", "Your data")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#000000]/75">
            {t(
              "Vous pouvez aussi effacer les cookies et les données du site dans les réglages de votre navigateur. Pour le reste de vos données et vos droits, voir la ",
              "Puoi anche cancellare i cookie e i dati del sito nelle impostazioni del browser. Per il resto dei tuoi dati e i tuoi diritti, vedi l'",
              "You can also delete the site's cookies and data in your browser settings. For the rest of your data and your rights, see the ",
            )}
            <Link
              href={privacyHref}
              className="font-medium underline decoration-[#ff7d00] underline-offset-4"
            >
              {t("politique de confidentialité", "informativa sulla privacy", "privacy policy")}
            </Link>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
