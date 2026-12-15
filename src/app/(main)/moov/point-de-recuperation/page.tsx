import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Briefcase, Check, House, MapPin, Store, type LucideIcon } from "lucide-react";

import Link from "@/components/i18n/link";
import { PickupPointForm } from "@/components/moov-home/pickup-point-form";
import { pickText } from "@/lib/i18n/pick";
import { getLocale } from "@/lib/i18n/server";
import { MOOV_COUNTRIES, moovCountryName } from "@/lib/logistic/countries";
import { PICKUP_BONUSES, PICKUP_POINTS_OPEN, PICKUP_RATES, PICKUP_RULES, pickupMonth } from "@/lib/logistic/pickup-points";

// « Devenir point de récupération » (propriétaire, 15/12/2026) : une maison, une
// boutique, un lieu de travail garde des colis, les remet à leurs destinataires et
// gagne de l'argent. Montants et règles : src/lib/logistic/pickup-points.ts.

export async function generateMetadata(): Promise<Metadata> {
  if (!PICKUP_POINTS_OPEN) notFound();
  const t = pickText(await getLocale());
  return {
    title: t("Point de récupération — Jalofa Moov", "Punto di ritiro — Jalofa Moov", "Pickup point — Jalofa Moov"),
    description: t(
      "Maison, boutique ou lieu de travail : gardez les colis de votre quartier, remettez-les à leurs destinataires et gagnez de l'argent.",
      "Casa, negozio o luogo di lavoro: tieni i pacchi del tuo quartiere, consegnali ai destinatari e guadagna.",
      "Home, shop or workplace: keep your neighbourhood's parcels, hand them to their recipients and earn money.",
    ),
  };
}

const H2 = "text-3xl font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-4xl";
const WRAP = "mx-auto max-w-7xl px-6 py-16 sm:py-24";
const TH = "py-3 text-left text-[13px] font-normal text-[#f3eee4]/60";
const TH_NUM = "py-3 pl-4 text-right text-[13px] font-normal text-[#f3eee4]/60";
const NUM = "py-4 pl-4 text-right tabular-nums whitespace-nowrap";

export default async function PickupPointPage() {
  if (!PICKUP_POINTS_OPEN) notFound();
  const locale = await getLocale();
  const t = pickText(locale);
  const r = PICKUP_RULES;

  const intl = locale === "it" ? "it-IT" : locale === "en" ? "en-GB" : "fr-FR";
  // useGrouping « always » : sinon l'italien n'écrit pas le séparateur sous 10 000.
  const fcfa = (n: number) => `${new Intl.NumberFormat(intl, { useGrouping: "always" }).format(n)} FCFA`;
  const eur = (cents: number) => new Intl.NumberFormat(intl, { style: "currency", currency: "EUR" }).format(cents / 100);

  const places: { icon: LucideIcon; title: string; text: string }[] = [
    {
      icon: House,
      title: t("Votre maison", "Casa tua", "Your home"),
      text: t("Vous êtes souvent chez vous et vous avez un coin libre.", "Sei spesso a casa e hai un angolo libero.", "You're often at home and have a spare corner."),
    },
    {
      icon: Store,
      title: t("Votre boutique", "Il tuo negozio", "Your shop"),
      text: t("Ceux qui viennent chercher un colis découvrent votre boutique.", "Chi viene a ritirare un pacco scopre il tuo negozio.", "People collecting a parcel discover your shop."),
    },
    {
      icon: Briefcase,
      title: t("Votre lieu de travail", "Il tuo luogo di lavoro", "Your workplace"),
      text: t("Bureau, atelier, salon : avec l'accord du responsable.", "Ufficio, laboratorio, salone: con il consenso del responsabile.", "Office, workshop, salon: with the manager's agreement."),
    },
    {
      icon: MapPin,
      title: t("Un autre lieu", "Un altro luogo", "Another place"),
      text: t("École, association, station-service : dites-nous où.", "Scuola, associazione, stazione di servizio: dicci dove.", "School, association, petrol station: tell us where."),
    },
  ];

  const steps = [
    {
      title: t("Le livreur dépose", "Il corriere consegna a te", "The courier drops off"),
      text: t("Vous regardez l'état du colis et vous confirmez que vous l'avez reçu.", "Controlli lo stato del pacco e confermi di averlo ricevuto.", "You check the parcel's condition and confirm you received it."),
    },
    {
      title: t("Vous gardez", "Tu lo custodisci", "You keep it"),
      text: t(`Le colis reste fermé, à l'abri, ${r.keepDays} jours au plus.`, `Il pacco resta chiuso, al sicuro, per ${r.keepDays} giorni al massimo.`, `The parcel stays sealed and safe for up to ${r.keepDays} days.`),
    },
    {
      title: t("Le destinataire passe", "Passa il destinatario", "The recipient comes"),
      text: t("Il vous donne son code de retrait. Si le code est bon, vous remettez le colis.", "Ti dà il suo codice di ritiro. Se il codice è giusto, consegni il pacco.", "They give you their pickup code. If it is correct, you hand over the parcel."),
    },
    {
      title: t("Vous êtes payé", "Vieni pagato", "You get paid"),
      text: t("Chaque colis remis s'ajoute à vos gains du mois.", "Ogni pacco consegnato si aggiunge ai guadagni del mese.", "Each parcel handed over adds to your monthly earnings."),
    },
  ];

  const sizeName = {
    small: [t("Petit", "Piccolo", "Small"), t("Enveloppe", "Busta", "Envelope")],
    medium: [t("Moyen", "Medio", "Medium"), t("Boîte à chaussures", "Scatola da scarpe", "Shoebox")],
    large: [t("Grand", "Grande", "Large"), t("Valise cabine", "Valigia da cabina", "Cabin bag")],
    xlarge: [t("Très grand", "Molto grande", "Extra large"), t("Grande valise", "Valigia grande", "Large suitcase")],
  } as const;

  // Exemple : 3 colis moyens par jour, 26 jours dans le mois.
  const exampleParcels = 3 * 26;
  const example = pickupMonth(exampleParcels);

  const conditions: { title: string; items: string[] }[] = [
    {
      title: t("Vous", "Tu", "You"),
      items: [
        t("Vous avez 18 ans ou plus.", "Hai almeno 18 anni.", "You are 18 or over."),
        t("Vous avez une pièce d'identité valide, que Jalofa vérifie avant de vous accepter.", "Hai un documento d'identità valido, che Jalofa verifica prima di accettarti.", "You have a valid ID, which Jalofa checks before approving you."),
        t("Vous avez un smartphone connecté à internet et un numéro où vous joindre.", "Hai uno smartphone connesso a internet e un numero a cui contattarti.", "You have a smartphone with internet and a number we can reach you on."),
        t("Vous avez un compte Wave, Orange Money ou bancaire à votre nom.", "Hai un conto Wave, Orange Money o bancario a tuo nome.", "You have a Wave, Orange Money or bank account in your own name."),
      ],
    },
    {
      title: t("Votre lieu", "Il tuo luogo", "Your place"),
      items: [
        t("Une adresse fixe, facile à trouver.", "Un indirizzo fisso, facile da trovare.", "A fixed address that is easy to find."),
        t("Un endroit propre, sec et fermé à clé, hors de portée du public et des enfants.", "Uno spazio pulito, asciutto e chiuso a chiave, lontano dal pubblico e dai bambini.", "A clean, dry, locked space, out of reach of the public and children."),
        t(`Ouvert au moins ${r.minDaysPerWeek} jours par semaine, aux heures annoncées.`, `Aperto almeno ${r.minDaysPerWeek} giorni a settimana, negli orari indicati.`, `Open at least ${r.minDaysPerWeek} days a week, at the hours you state.`),
        t("Si vous n'êtes pas propriétaire ou responsable du lieu, vous avez son accord.", "Se non sei proprietario o responsabile del luogo, hai il suo consenso.", "If you don't own or manage the place, you have permission from the person who does."),
        t("Pour une maison, l'adresse exacte est donnée seulement au livreur et aux destinataires des colis que vous gardez.", "Per una casa, l'indirizzo esatto è dato solo al corriere e ai destinatari dei pacchi che custodisci.", "For a home, the exact address is given only to the courier and to recipients of parcels you are keeping."),
      ],
    },
    {
      title: t("Avec chaque colis", "Con ogni pacco", "With every parcel"),
      items: [
        t("Vous n'ouvrez jamais un colis.", "Non apri mai un pacco.", "You never open a parcel."),
        t("Vous le remettez seulement contre le bon code de retrait.", "Lo consegni solo con il codice di ritiro corretto.", "You hand it over only against the correct pickup code."),
        t("Vous refusez un colis ouvert, abîmé ou suspect, et vous prévenez Jalofa.", "Rifiuti un pacco aperto, danneggiato o sospetto e avvisi Jalofa.", "You refuse a parcel that is open, damaged or suspicious, and tell Jalofa."),
        t("Vous ne demandez jamais d'argent au destinataire ni au livreur.", "Non chiedi mai soldi al destinatario né al corriere.", "You never ask the recipient or the courier for money."),
        t("Vous gardez pour vous les noms, numéros et adresses des destinataires.", "Tieni riservati nomi, numeri e indirizzi dei destinatari.", "You keep recipients' names, numbers and addresses confidential."),
      ],
    },
    {
      title: t("En cas de problème", "In caso di problema", "If something goes wrong"),
      items: [
        t(`Colis non retiré après ${r.keepDays} jours : vous prévenez Jalofa, qui organise son retour. Il n'est pas payé.`, `Pacco non ritirato dopo ${r.keepDays} giorni: avvisi Jalofa, che organizza il reso. Non viene pagato.`, `Parcel not collected after ${r.keepDays} days: you tell Jalofa, who arranges its return. It is not paid.`),
        t(`Colis perdu, volé ou abîmé : vous le signalez sous ${r.reportHours} heures.`, `Pacco perso, rubato o danneggiato: lo segnali entro ${r.reportHours} ore.`, `Parcel lost, stolen or damaged: you report it within ${r.reportHours} hours.`),
        t("Entre sa réception et sa remise, vous répondez du colis s'il est perdu ou abîmé par votre faute.", "Dalla ricezione alla consegna, rispondi del pacco se si perde o si danneggia per colpa tua.", "From receipt to handover, you are liable for the parcel if it is lost or damaged through your fault."),
        t("Une fraude, un colis ouvert ou remis sans code met fin au partenariat.", "Una frode, un pacco aperto o consegnato senza codice mette fine alla collaborazione.", "Fraud, or opening a parcel or handing it over without the code, ends the partnership."),
      ],
    },
    {
      title: t("Votre argent", "I tuoi soldi", "Your money"),
      items: [
        t("Un colis compte quand il est remis avec le bon code.", "Un pacco conta quando è consegnato con il codice corretto.", "A parcel counts once it is handed over with the correct code."),
        t(`Les gains d'un mois sont versés au plus tard le ${r.payByDay} du mois suivant.`, `I guadagni di un mese sono versati entro il giorno ${r.payByDay} del mese successivo.`, `A month's earnings are paid by day ${r.payByDay} of the following month.`),
        t("En Afrique, en FCFA par Wave ou Orange Money. Ailleurs, en euros par virement.", "In Africa, in FCFA con Wave o Orange Money. Altrove, in euro con bonifico.", "In Africa, in CFA francs by Wave or Orange Money. Elsewhere, in euros by bank transfer."),
        t("Vous déclarez vos gains selon les règles de votre pays.", "Dichiari i guadagni secondo le regole del tuo paese.", "You declare your earnings under your country's rules."),
      ],
    },
    {
      title: t("Pause et arrêt", "Pausa e chiusura", "Pausing and stopping"),
      items: [
        t("L'inscription est gratuite.", "L'iscrizione è gratuita.", "Signing up is free."),
        t(`Vous faites une pause ou vous arrêtez quand vous voulez, en prévenant ${r.noticeDays} jours avant.`, `Fai una pausa o smetti quando vuoi, avvisando ${r.noticeDays} giorni prima.`, `You can pause or stop whenever you like, with ${r.noticeDays} days' notice.`),
        t("Avant d'arrêter, vous remettez ou rendez tous les colis. Vos gains vous sont versés.", "Prima di smettere, consegni o restituisci tutti i pacchi. I tuoi guadagni ti vengono versati.", "Before stopping, you hand over or return every parcel. Your earnings are paid to you."),
        t("Si ces règles ou les montants changent, nous vous prévenons avant.", "Se queste regole o gli importi cambiano, ti avvisiamo prima.", "If these rules or the amounts change, we tell you beforehand."),
      ],
    },
  ];

  const countries = MOOV_COUNTRIES.map((c) => ({ code: c.code, name: moovCountryName(c, locale) }));
  const africa = t("Afrique", "Africa", "Africa");
  const elsewhere = t("Ailleurs", "Altrove", "Elsewhere");

  return (
    <div className="bg-[#141414] text-[#f3eee4]">
      {/* ───────── Promesse ───────── */}
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-16 sm:pt-28 sm:pb-24">
        <p className="text-[14px] font-medium text-[#ff7d00]">{t("Point de récupération", "Punto di ritiro", "Pickup point")}</p>
        <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
          {t("Gardez des colis.", "Custodisci pacchi.", "Keep parcels.")}
          <br />
          {t("Gagnez de l'argent.", "Guadagna.", "Earn money.")}
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#f3eee4]/75">
          {t(
            "Vous recevez les colis de votre quartier et vous les remettez à leurs destinataires. Chaque colis remis est payé.",
            "Ricevi i pacchi del tuo quartiere e li consegni ai destinatari. Ogni pacco consegnato è pagato.",
            "You receive your neighbourhood's parcels and hand them to their recipients. Every parcel handed over is paid.",
          )}
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href="#inscription" className="inline-flex items-center gap-2 rounded-full bg-[#e2dcce] px-6 py-3 text-[15px] font-semibold text-[#000000] transition-opacity hover:opacity-85">
            {t("Proposer mon lieu", "Proponi il tuo luogo", "Offer my place")}
            <ArrowRight aria-hidden className="size-4" />
          </a>
          <span className="text-[14px] text-[#f3eee4]/60">
            {t("Ouverture ville par ville", "Apertura città per città", "Opening city by city")}
          </span>
        </div>
      </section>

      {/* ───────── Les lieux ───────── */}
      <section className="bg-[#0e0e0e]">
        <div className={WRAP}>
          <h2 className={H2}>{t("Quel lieu ?", "Quale luogo?", "Which place?")}</h2>
          <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
            {places.map((p) => (
              <li key={p.title} className="flex gap-5 border-t border-[#f3eee4]/15 py-6">
                <p.icon aria-hidden className="mt-0.5 size-6 shrink-0 text-[#ff7d00]" strokeWidth={1.6} />
                <div>
                  <h3 className="text-lg font-semibold">{p.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#f3eee4]/70">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Comment ça marche ───────── */}
      <section className={WRAP}>
        <h2 className={H2}>{t("Comment ça marche", "Come funziona", "How it works")}</h2>
        <ol className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="grid size-9 place-items-center rounded-full border border-[#ff7d00] text-[14px] font-semibold text-[#ff7d00]">{i + 1}</span>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#f3eee4]/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ───────── Gains ───────── */}
      <section id="gains" className="scroll-mt-20 bg-[#0e0e0e]">
        <div className={WRAP}>
          <h2 className={H2}>{t("Ce que vous gagnez", "Quanto guadagni", "What you earn")}</h2>
          <div className="mt-10 grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <h3 className="text-lg font-semibold">{t("Par colis remis", "Per pacco consegnato", "Per parcel handed over")}</h3>
              <table className="mt-4 w-full text-[15px]">
                <thead>
                  <tr className="border-b border-[#f3eee4]/15">
                    <th scope="col" className={TH}>{t("Taille", "Dimensione", "Size")}</th>
                    <th scope="col" className={TH_NUM}>{africa}</th>
                    <th scope="col" className={TH_NUM}>{elsewhere}</th>
                  </tr>
                </thead>
                <tbody>
                  {PICKUP_RATES.map((x) => (
                    <tr key={x.size} className="border-b border-[#f3eee4]/10">
                      <th scope="row" className="py-4 text-left font-medium">
                        {sizeName[x.size][0]}
                        <span className="block text-[13px] font-normal text-[#f3eee4]/60">{sizeName[x.size][1]}</span>
                      </th>
                      <td className={NUM}>{fcfa(x.fcfa)}</td>
                      <td className={NUM}>{eur(x.eurCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3 className="text-lg font-semibold">{t("Prime du mois", "Premio del mese", "Monthly bonus")}</h3>
              <table className="mt-4 w-full text-[15px]">
                <thead>
                  <tr className="border-b border-[#f3eee4]/15">
                    <th scope="col" className={TH}>{t("Colis remis", "Pacchi consegnati", "Parcels handed over")}</th>
                    <th scope="col" className={TH_NUM}>{africa}</th>
                    <th scope="col" className={TH_NUM}>{elsewhere}</th>
                  </tr>
                </thead>
                <tbody>
                  {PICKUP_BONUSES.map((x) => (
                    <tr key={x.parcels} className="border-b border-[#f3eee4]/10">
                      <th scope="row" className="py-4 text-left font-medium">
                        {t(`${x.parcels} ou plus`, `${x.parcels} o più`, `${x.parcels} or more`)}
                      </th>
                      <td className={NUM}>+ {fcfa(x.fcfa)}</td>
                      <td className={NUM}>+ {eur(x.eurCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 text-[14px] leading-relaxed text-[#f3eee4]/60">
                {t("La prime du plus haut palier atteint s'ajoute à vos gains. Les primes ne se cumulent pas.", "Il premio della soglia più alta raggiunta si aggiunge ai guadagni. I premi non si sommano.", "The bonus for the highest level you reach is added to your earnings. Bonuses do not add up.")}
              </p>
            </div>
          </div>
          <p className="mt-14 max-w-3xl text-lg leading-relaxed sm:text-xl">
            {t(
              `Exemple : 3 colis moyens par jour, 26 jours par mois, soit ${exampleParcels} colis. Vous recevez ${fcfa(example.fcfa)} en Afrique, ou ${eur(example.eurCents)} ailleurs, prime comprise.`,
              `Esempio: 3 pacchi medi al giorno, 26 giorni al mese, cioè ${exampleParcels} pacchi. Ricevi ${fcfa(example.fcfa)} in Africa, o ${eur(example.eurCents)} altrove, premio compreso.`,
              `Example: 3 medium parcels a day, 26 days a month, or ${exampleParcels} parcels. You receive ${fcfa(example.fcfa)} in Africa, or ${eur(example.eurCents)} elsewhere, bonus included.`,
            )}
          </p>
          <p className="mt-3 text-[14px] text-[#f3eee4]/60">
            {t("Le nombre de colis dépend de votre quartier : il n'est pas garanti.", "Il numero di pacchi dipende dal tuo quartiere: non è garantito.", "The number of parcels depends on your area and is not guaranteed.")}
          </p>
        </div>
      </section>

      {/* ───────── Conditions ───────── */}
      <section id="conditions" className="scroll-mt-20">
        <div className={WRAP}>
          <h2 className={H2}>{t("Les conditions", "Le condizioni", "The conditions")}</h2>
          <div className="mt-10 grid gap-x-16 gap-y-12 md:grid-cols-2">
            {conditions.map((c) => (
              <div key={c.title} className="border-t border-[#f3eee4]/15 pt-6">
                <h3 className="text-lg font-semibold">{c.title}</h3>
                <ul className="mt-4 space-y-3">
                  {c.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-[#f3eee4]/80">
                      <Check aria-hidden className="mt-1 size-4 shrink-0 text-[#ff7d00]" strokeWidth={2.5} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-12 text-[15px] text-[#f3eee4]/70">
            {t("Certains objets ne passent jamais par Jalofa Moov : ", "Alcuni oggetti non passano mai da Jalofa Moov: ", "Some items never go through Jalofa Moov: ")}
            <Link href="/moov/objets-interdits" className="underline underline-offset-4 hover:text-[#ff7d00]">
              {t("voir les objets interdits", "vedi gli oggetti vietati", "see prohibited items")}
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ───────── Inscription ───────── */}
      <section id="inscription" className="scroll-mt-20 bg-[#0e0e0e]">
        <div className={`${WRAP} grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <div>
            <h2 className={H2}>{t("Proposez votre lieu", "Proponi il tuo luogo", "Offer your place")}</h2>
            <p className="mt-5 text-lg leading-relaxed text-[#f3eee4]/70">
              {t(
                "Nous vous contactons, nous vérifions votre lieu et votre pièce d'identité. Vous recevez vos premiers colis quand le service ouvre dans votre ville.",
                "Ti contattiamo e verifichiamo il luogo e il documento. Ricevi i primi pacchi quando il servizio apre nella tua città.",
                "We contact you and check your place and your ID. You receive your first parcels when the service opens in your city.",
              )}
            </p>
          </div>
          <PickupPointForm countries={countries} />
        </div>
      </section>
    </div>
  );
}
