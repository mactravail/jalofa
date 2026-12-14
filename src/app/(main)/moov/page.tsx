import type { Metadata } from "next";

import Link from "@/components/i18n/link";
import { getLocale } from "@/lib/i18n/server";
import { pickText } from "@/lib/i18n/pick";
import { getMoovConfig, moovPageTitle, type MoovPageSlug } from "@/lib/logistic/public-content";

// Page de l'app mobile Jalofa Moov. Les textes légaux sous /moov/… sont lus en
// direct dans la base de l'app (src/lib/logistic/public-content.ts).
//
// Refonte du 29/11/2026 (propriétaire : « trop IA, texte court, l'essentiel,
// élégant, professionnel ») : mise en page éditoriale, typographie seule.
// Aucune icône, carte, étiquette ni reçu. Deux blocs : la promesse (sur la
// photo), envoyer / porter côte à côte. Serif (Cormorant) pour les titres,
// sans fine pour le reste, filets fins, beaucoup de blanc.
// 29/11/2026 : fond noir charbon #141414, textes crème #F3EEE4, bouton sable,
// orange #ff7d00 rare ; photo en tête ; pas d'italique ; exemple chiffré retiré.

export async function generateMetadata(): Promise<Metadata> {
  const t = pickText(await getLocale());
  return {
    title: "Jalofa Moov",
    description: t(
      "Livraison en ville et entre pays pour particuliers, boutiques et e-commerce, avec des livreurs et voyageurs qui font déjà le trajet. Ou portez un colis et gagnez de l'argent.",
      "Consegne in città e tra paesi per privati, negozi ed e-commerce, con corrieri e viaggiatori che fanno già il tragitto. Oppure porta un pacco e guadagna.",
      "Delivery in town and between countries for individuals, shops and e-commerce, with couriers and travellers already making the trip. Or carry a parcel and earn money.",
    ),
  };
}

const SUPPORT_EMAIL = "mactravail23@gmail.com";

export default async function MoovPage() {
  const locale = await getLocale();
  const t = pickText(locale);
  const config = await getMoovConfig();

  // 08/12/2026 (propriétaire : « explique c'est quoi Jalofa Moov et comment elle
  // fonctionne ») : présentation, étapes complètes, ce qui protège le client.
  const intro = [
    t(
      "Jalofa Moov met en relation ceux qui ont un colis à envoyer et ceux qui font déjà le trajet : un livreur dans votre ville, ou un voyageur qui a de la place dans sa valise, par exemple de Paris à Dakar ou de Milan à Rome.",
      "Jalofa Moov mette in contatto chi ha un pacco da spedire e chi fa già il tragitto: un corriere nella tua città, o un viaggiatore con spazio in valigia, per esempio da Parigi a Dakar o da Milano a Roma.",
      "Jalofa Moov connects people who have a parcel to send with people who are already making the trip: a courier in your city, or a traveller with room in their suitcase, for example from Paris to Dakar or from Milan to Rome.",
    ),
    t(
      "Chaque voyageur fixe son prix au kilo. Vous comparez, vous choisissez, vous payez dans l'app, il livre.",
      "Ogni viaggiatore decide il suo prezzo al chilo. Confronti, scegli, paghi nell'app, lui consegna.",
      "Each traveller sets their own price per kilo. You compare, you choose, you pay in the app, they deliver.",
    ),
  ];

  const columns = [
    {
      label: t("Envoyer", "Spedire", "Send"),
      title: t("Envoyez vos colis", "Spedisci i tuoi pacchi", "Send your parcels"),
      steps: [
        t("Indiquez le poids, la taille, le départ et l'arrivée.", "Indica peso, dimensione, partenza e arrivo.", "Enter the weight, the size, the departure and the arrival."),
        t("Comparez les voyageurs disponibles et leurs prix.", "Confronta i viaggiatori disponibili e i loro prezzi.", "Compare the available travellers and their prices."),
        t("Choisissez-en un : il accepte ou refuse votre demande.", "Scegline uno: accetta o rifiuta la tua richiesta.", "Choose one: they accept or decline your request."),
        t(
          "Payez dans l'app après son accord : Wave, Orange Money ou carte.",
          "Paga nell'app dopo il suo sì: carta, Apple Pay o Google Pay.",
          "Pay in the app once they accept: card, Apple Pay, Google Pay, Wave or Orange Money.",
        ),
        t(
          "Le colis est remis au destinataire contre votre code de livraison.",
          "Il pacco viene consegnato al destinatario con il tuo codice di consegna.",
          "The parcel is handed to the recipient in exchange for your delivery code.",
        ),
      ],
    },
    {
      label: t("Porter", "Portare", "Carry"),
      title: t("Portez un colis", "Porta un pacco", "Carry a parcel"),
      steps: [
        t(
          "Inscrivez-vous avec votre pièce d'identité ; Jalofa valide votre compte.",
          "Iscriviti con il tuo documento d'identità; Jalofa convalida il tuo account.",
          "Sign up with your ID; Jalofa approves your account.",
        ),
        t("Publiez votre trajet, vos kilos libres et votre prix au kilo.", "Pubblica il tragitto, i chili liberi e il prezzo al chilo.", "Post your route, your free kilos and your price per kilo."),
        t("Acceptez les demandes qui vous conviennent.", "Accetta le richieste che ti vanno bene.", "Accept the requests that suit you."),
        t(
          "Récupérez le colis et livrez-le contre le code du destinataire.",
          "Ritira il pacco e consegnalo con il codice del destinatario.",
          "Pick up the parcel and deliver it in exchange for the recipient's code.",
        ),
        t(
          "Recevez votre argent après la livraison, moins 10 % de commission Jalofa.",
          "Ricevi i tuoi soldi dopo la consegna, meno il 10 % di commissione Jalofa.",
          "Get your money after delivery, minus a 10% Jalofa commission.",
        ),
      ],
      cta: { href: "/moov/porter-des-colis", text: t("Porter un colis", "Porta un pacco", "Carry a parcel") },
      note: t("18 ans ou plus · pièce d'identité · smartphone", "18+ anni · documento d'identità · smartphone", "18 or over · ID · smartphone"),
    },
  ];

  const safety = [
    t(
      "Rien à payer tant que le voyageur n'a pas accepté.",
      "Non paghi nulla finché il viaggiatore non ha accettato.",
      "Nothing to pay until the traveller has accepted.",
    ),
    t(
      "Votre argent reste bloqué par Jalofa jusqu'à la livraison.",
      "I tuoi soldi restano bloccati da Jalofa fino alla consegna.",
      "Jalofa holds your money until delivery.",
    ),
    t(
      "Chaque voyageur est vérifié sur pièce d'identité.",
      "Ogni viaggiatore è verificato con un documento d'identità.",
      "Every traveller is checked against an ID document.",
    ),
    t(
      "Un code à 4 chiffres prouve que le bon destinataire a reçu le colis.",
      "Un codice di 4 cifre prova che il pacco è arrivato al destinatario giusto.",
      "A 4-digit code proves the right recipient received the parcel.",
    ),
  ];

  // 14/12/2026 (propriétaire : « complète le site avec tous nos services, pour qui ;
  // on travaille avec des e-commerces, des boutiques, des particuliers ») : services,
  // publics, objets. Seules des fonctions qui existent ; l'annonce de colis (§0.53)
  // n'est pas encore dans l'app publiée : marquée « Bientôt ».
  const soon = t("Bientôt dans l'app", "Presto nell'app", "Coming soon to the app");
  const services: { id: string; title: string; text: string; soon?: boolean }[] = [
    {
      id: "en-ville",
      title: t("Livraison en ville", "Consegna in città", "Delivery in town"),
      text: t(
        "Un livreur à moto, en voiture ou à vélo récupère votre colis et le livre dans la ville. Il répond en 30 minutes.",
        "Un corriere in moto, in auto o in bici ritira il tuo pacco e lo consegna in città. Risponde entro 30 minuti.",
        "A courier by motorbike, car or bike picks up your parcel and delivers it across town. They reply within 30 minutes.",
      ),
    },
    {
      id: "entre-pays",
      title: t("Entre villes et pays", "Tra città e paesi", "Between cities and countries"),
      text: t(
        "Un voyageur ou un GP qui fait déjà le trajet porte votre colis : Paris ↔ Dakar, Milan → Rome, Dakar → Thiès. Prix au kilo.",
        "Un viaggiatore o un GP che fa già il tragitto porta il tuo pacco: Parigi ↔ Dakar, Milano → Roma, Dakar → Thiès. Prezzo al chilo.",
        "A traveller or GP already making the trip carries your parcel: Paris ↔ Dakar, Milan → Rome, Dakar → Thiès. Price per kilo.",
      ),
    },
    {
      id: "deux-etapes",
      title: t("Jusqu'à la porte, en deux étapes", "Fino alla porta, in due tappe", "To the door, in two legs"),
      text: t(
        "Paris → Mbour : un voyageur jusqu'à Thiès, puis un livreur local jusqu'à la porte. Un seul paiement, un seul code.",
        "Parigi → Mbour: un viaggiatore fino a Thiès, poi un corriere locale fino alla porta. Un solo pagamento, un solo codice.",
        "Paris → Mbour: a traveller to Thiès, then a local courier to the door. One payment, one code.",
      ),
    },
    {
      id: "annonce",
      title: t("Annonce de colis", "Annuncio di pacco", "Parcel listing"),
      text: t(
        "Décrivez votre objet avec une photo, le trajet et la date. Les livreurs de la zone vous proposent leur prix, vous choisissez. Même pour un meuble ou un vélo.",
        "Descrivi il tuo oggetto con una foto, il tragitto e la data. I corrieri della zona ti propongono il loro prezzo, tu scegli. Anche per un mobile o una bici.",
        "Describe your item with a photo, the route and the date. Couriers in the area offer their price, you choose. Even for furniture or a bike.",
      ),
      soon: true,
    },
  ];

  const senders = [
    {
      id: "particuliers",
      who: t("Particuliers", "Privati", "Individuals"),
      what: t(
        "Un cadeau pour la famille, un objet vendu en ligne, des papiers, un petit meuble.",
        "Un regalo per la famiglia, un oggetto venduto online, dei documenti, un piccolo mobile.",
        "A gift for family, an item sold online, documents, a small piece of furniture.",
      ),
    },
    {
      id: "diaspora",
      who: t("Diaspora", "Diaspora", "Diaspora"),
      what: t(
        "Depuis Paris ou Milan, envoyez au pays. Ou recevez de Dakar ce qui vous manque.",
        "Da Parigi o Milano, spedisci a casa. Oppure ricevi da Dakar quello che ti manca.",
        "From Paris or Milan, send home. Or get what you miss sent from Dakar.",
      ),
    },
    {
      id: "boutiques",
      who: t("Boutiques et commerces", "Negozi e commercianti", "Shops and retailers"),
      what: t(
        "Livrez vos clients sans avoir de livreur à vous. Ouvrez un compte Entreprise dans l'app.",
        "Consegna ai tuoi clienti senza avere un corriere tuo. Apri un account Azienda nell'app.",
        "Deliver to your customers without your own courier. Open a Business account in the app.",
      ),
    },
    {
      id: "e-commerce",
      who: t("E-commerce et vendeurs en ligne", "E-commerce e venditori online", "E-commerce and online sellers"),
      what: t(
        "Vous vendez sur votre site, Instagram ou WhatsApp : chaque commande trouve un livreur, en ville ou vers un autre pays.",
        "Vendi sul tuo sito, su Instagram o WhatsApp: ogni ordine trova un corriere, in città o verso un altro paese.",
        "You sell on your website, Instagram or WhatsApp: every order finds a courier, in town or to another country.",
      ),
    },
    {
      id: "ateliers",
      who: t("Ateliers et artisans", "Laboratori e artigiani", "Workshops and makers"),
      what: t(
        "Tailleurs, créateurs, traiteurs : la commande est prête, un livreur l'apporte au client.",
        "Sarti, creatori, catering: l'ordine è pronto, un corriere lo porta al cliente.",
        "Tailors, designers, caterers: the order is ready, a courier takes it to the customer.",
      ),
    },
  ];

  const carriers = [
    {
      id: "voyageurs",
      who: t("Voyageurs et GP", "Viaggiatori e GP", "Travellers and GPs"),
      what: t(
        "Vous partez avec de la place dans la valise : publiez votre trajet et votre prix au kilo.",
        "Parti con spazio in valigia: pubblica il tuo tragitto e il tuo prezzo al chilo.",
        "You're leaving with room in your suitcase: post your route and your price per kilo.",
      ),
    },
    {
      id: "chauffeurs",
      who: t("Chauffeurs et livreurs à moto", "Autisti e corrieri in moto", "Drivers and motorbike couriers"),
      what: t(
        "Vous roulez déjà en ville ou entre deux villes : gagnez de l'argent sur chaque course.",
        "Guidi già in città o tra due città: guadagna su ogni consegna.",
        "You already drive in town or between cities: earn money on every job.",
      ),
    },
  ];

  const sizes = [
    { name: t("Petit", "Piccolo", "Small"), example: t("Enveloppe, papiers, bijoux", "Busta, documenti, gioielli", "Envelope, documents, jewellery") },
    { name: t("Moyen", "Medio", "Medium"), example: t("Boîte à chaussures, vêtements", "Scatola da scarpe, vestiti", "Shoebox, clothes") },
    { name: t("Grand", "Grande", "Large"), example: t("Valise cabine, carton", "Valigia da cabina, scatolone", "Cabin bag, box") },
    { name: t("Très grand", "Molto grande", "Extra large"), example: t("Grande valise", "Valigia grande", "Large suitcase") },
    {
      name: t("Encombrant", "Ingombrante", "Bulky"),
      example: t("Chaise, vélo, armoire, canapé, frigo", "Sedia, bici, armadio, divano, frigo", "Chair, bike, wardrobe, sofa, fridge"),
      soon: true,
    },
  ];

  const legal: MoovPageSlug[] = ["conditions", "termes-livreur", "confidentialite", "objets-interdits", "faq"];

  return (
    <div className="bg-[#141414] text-[#f3eee4]">
      {/* ───────── Promesse ───────── */}
      {/* 09/12/2026 (maquette du propriétaire) : texte à gauche (titre, phrase, boutons
          Google Play / App Store, garanties), à droite un montage : deux photos, deux
          téléphones avec de VRAIES captures de l'app (store/app_store_src/raw, réduites dans
          public/moov/hero/), deux étiquettes de trajet. Pas de carte ni de prix inventé :
          l'app n'a pas de carte (§0.9) et chaque voyageur fixe son prix. */}
      <section className="relative isolate overflow-hidden border-b border-[#ff7d00]/40">
        <div
          aria-hidden
          className="absolute -right-40 top-1/2 -z-10 size-[44rem] -translate-y-1/2 rounded-full bg-[#ff7d00]/10 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
          <div>
            <h1 className="text-[2.5rem] font-bold leading-[1.08] tracking-[-0.02em] sm:text-6xl lg:text-[3.6rem]">
              {t(
                "Vos colis livrés partout, par ceux qui font déjà le trajet.",
                "I tuoi pacchi consegnati ovunque, da chi fa già il tragitto.",
                "Your parcels delivered anywhere, by people already making the trip.",
              )}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#f3eee4]/75 sm:text-lg">
              {t(
                "Particuliers, boutiques, e-commerce : envoyez vos colis en ville ou à l'étranger, à moindre coût. Ou rentabilisez vos trajets en portant des colis.",
                "Privati, negozi, e-commerce: spedisci i tuoi pacchi in città o all'estero, spendendo poco. Oppure guadagna dai tuoi viaggi portando pacchi.",
                "Individuals, shops, e-commerce: send your parcels in town or abroad, for less. Or make your trips pay by carrying parcels.",
              )}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <StoreButton
                href={config.storeUrl ?? "https://play.google.com/store/apps/details?id=com.jalofa.logistic"}
                icon={<GooglePlayIcon />}
                small={t("Disponible sur", "Disponibile su", "Get it on")}
                name="Google Play"
                outline
              />
              <StoreButton
                href={config.appStoreUrl}
                icon={<AppleIcon />}
                small={config.appStoreUrl ? t("Télécharger dans", "Scarica su", "Download on the") : t("Bientôt sur", "Presto su", "Coming soon on")}
                name="App Store"
                outline
              />
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[#f3eee4]/80">
              {[
                t("Inscription gratuite", "Iscrizione gratuita", "Free sign-up"),
                t("Code de livraison", "Codice di consegna", "Delivery code"),
                t("Voyageurs vérifiés", "Viaggiatori verificati", "Verified travellers"),
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span aria-hidden className="text-[#ff7d00]">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <HeroVisual
            lang={locale === "it" ? "it" : locale === "en" ? "en" : "fr"}
            labels={[
              { route: "Dakar → Thiès", note: t("Au Sénégal", "In Senegal", "In Senegal") },
              { route: "Milano → Roma", note: t("Colis", "Pacco", "Parcel") },
            ]}
          />
        </div>
      </section>

      {/* ───────── Qu'est-ce que Jalofa Moov ? ───────── */}
      <section className="border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
            {t("Qu'est-ce que Jalofa Moov ?", "Cos'è Jalofa Moov?", "What is Jalofa Moov?")}
          </h2>
          <div className="space-y-5 text-lg leading-relaxed text-[#f3eee4]/75">
            {intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Nos services ───────── */}
      <section id="services" className="scroll-mt-20 border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
              {t("Nos services", "I nostri servizi", "Our services")}
            </h2>
            <p className="mt-6 max-w-sm text-[0.9375rem] leading-relaxed text-[#f3eee4]/60">
              {t(
                "Chaque livreur fixe son prix. Vous voyez le total avant de choisir, sans frais ajoutés.",
                "Ogni corriere decide il suo prezzo. Vedi il totale prima di scegliere, senza costi aggiunti.",
                "Each courier sets their price. You see the total before choosing, with no added fees.",
              )}
            </p>
          </div>
          <ol>
            {services.map((s, i) => (
              <li key={s.title} id={s.id} className="scroll-mt-24 grid grid-cols-[2.5rem_1fr] border-t border-[#f3eee4]/10 py-6">
                <span className="text-[13px] tabular-nums text-[#ff7d00]">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-lg font-semibold">
                    {s.title}
                    {s.soon && <span className="ml-3 align-middle text-[12px] font-normal text-[#f3eee4]/50">{soon}</span>}
                  </h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-[#f3eee4]/75">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Pour qui ? ───────── */}
      <section id="pour-qui" className="scroll-mt-20 border-t border-[#f3eee4]/15">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
          <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
            {t("Pour qui ?", "Per chi?", "Who is it for?")}
          </h2>
          <div className="mt-14 grid gap-14 md:grid-cols-[1.4fr_1fr] md:gap-16">
            <AudienceList label={t("Ils envoient", "Spediscono", "They send")} items={senders} />
            <AudienceList label={t("Ils portent", "Portano", "They carry")} items={carriers}>
              <Link
                href="/moov/porter-des-colis"
                className="mt-8 inline-block text-[15px] font-medium underline decoration-[#ff7d00] decoration-2 underline-offset-[6px]"
              >
                {t("Porter un colis", "Porta un pacco", "Carry a parcel")}
              </Link>
            </AudienceList>
          </div>
          <p className="mt-16 max-w-2xl border-t border-[#f3eee4]/10 pt-6 text-[0.9375rem] leading-relaxed text-[#f3eee4]/70">
            {t(
              "Vous êtes une entreprise avec beaucoup d'envois ? Écrivez-nous : ",
              "Sei un'azienda con molte spedizioni? Scrivici: ",
              "A business with many parcels to send? Write to us: ",
            )}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#f3eee4] underline decoration-[#ff7d00] underline-offset-4">
              {SUPPORT_EMAIL}
            </a>
          </p>
        </div>
      </section>

      {/* ───────── Ce que vous pouvez envoyer ───────── */}
      <section id="objets" className="scroll-mt-20 border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
              {t("Ce que vous pouvez envoyer", "Cosa puoi spedire", "What you can send")}
            </h2>
            <p className="mt-6 max-w-sm text-[0.9375rem] leading-relaxed text-[#f3eee4]/60">
              {t("De l'enveloppe au canapé. Une photo de l'objet est demandée.", "Dalla busta al divano. Serve una foto dell'oggetto.", "From an envelope to a sofa. A photo of the item is required.")}{" "}
              <Link href="/moov/objets-interdits" className="text-[#f3eee4]/85 underline decoration-[#ff7d00] underline-offset-4">
                {t("Objets interdits", "Oggetti vietati", "Prohibited items")}
              </Link>
            </p>
          </div>
          <ul>
            {sizes.map((z) => (
              <li key={z.name} className="flex items-baseline justify-between gap-6 border-t border-[#f3eee4]/10 py-3.5">
                <span className="text-[0.9375rem] font-medium">
                  {z.name}
                  {z.soon && <span className="ml-3 text-[12px] font-normal text-[#f3eee4]/50">{soon}</span>}
                </span>
                <span className="text-right text-[0.9375rem] text-[#f3eee4]/70">{z.example}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Envoyer / Porter ───────── */}
      <section id="comment" className="scroll-mt-20 border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl md:grid-cols-2">
          {columns.map((col, c) => (
            <div
              key={col.label}
              className={`px-6 py-20 sm:py-24 ${c === 1 ? "border-t border-[#f3eee4]/15 md:border-t-0 md:border-l md:pl-16" : "md:pr-16"}`}
            >
              <p className="text-[13px] text-[#ff7d00]">{t("Comment ça marche", "Come funziona", "How it works")}</p>
              <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">{col.title}</h2>
              <ul className="mt-12">
                {col.steps.map((step) => (
                  <li key={step} className="border-t border-[#f3eee4]/10 py-3.5 text-[0.9375rem] leading-snug text-[#f3eee4]/85">
                    {step}
                  </li>
                ))}
              </ul>
              {col.cta && (
                <div className="mt-10">
                  <Link
                    href={col.cta.href}
                    className="text-[15px] font-medium underline decoration-[#ff7d00] decoration-2 underline-offset-[6px]"
                  >
                    {col.cta.text}
                  </Link>
                  <p className="mt-4 text-[13px] text-[#f3eee4]/50">{col.note}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ───────── Ce qui vous protège ───────── */}
      <section id="securite" className="scroll-mt-20 border-t border-[#f3eee4]/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-5xl">
            {t("Ce qui vous protège", "Cosa ti protegge", "What protects you")}
          </h2>
          <ul>
            {safety.map((line) => (
              <li key={line} className="border-t border-[#f3eee4]/10 py-3.5 text-[0.9375rem] leading-snug text-[#f3eee4]/85">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Télécharger l'app (appel à l'action avant le pied de page) ───────── */}
      {/* 08/12/2026 : deux boutons, Google Play et App Store. Google Play = LOGISTIC_PLAY_STORE_URL
          si posée, sinon la fiche Play de com.jalofa.logistic. App Store = ios_store_url de l'admin
          (ou LOGISTIC_APP_STORE_URL) ; vide → « Bientôt sur l'App Store », sans lien. */}
      <section id="telecharger" className="scroll-mt-20 border-t border-[#f3eee4]/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-24 sm:py-32 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.02em] sm:text-6xl">
              {t("Tout se passe dans l'app", "Tutto succede nell'app", "It all happens in the app")}
            </h2>
            <p className="mt-6 max-w-md text-lg text-[#f3eee4]/70">
              {config.appStoreUrl
                ? t(
                    "Téléchargez Jalofa Moov pour envoyer ou porter un colis. Sur Android et iPhone.",
                    "Scarica Jalofa Moov per spedire o portare un pacco. Su Android e iPhone.",
                    "Download Jalofa Moov to send or carry a parcel. On Android and iPhone.",
                  )
                : t(
                    "Téléchargez Jalofa Moov pour envoyer ou porter un colis. Disponible sur Android, bientôt sur iPhone.",
                    "Scarica Jalofa Moov per spedire o portare un pacco. Disponibile su Android, presto su iPhone.",
                    "Download Jalofa Moov to send or carry a parcel. Available on Android, soon on iPhone.",
                  )}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <StoreButton
              href={config.storeUrl ?? "https://play.google.com/store/apps/details?id=com.jalofa.logistic"}
              icon={<GooglePlayIcon />}
              small={t("Disponible sur", "Disponibile su", "Get it on")}
              name="Google Play"
            />
            <StoreButton
              href={config.appStoreUrl}
              icon={<AppleIcon />}
              small={config.appStoreUrl ? t("Télécharger dans", "Scarica su", "Download on the") : t("Bientôt sur", "Presto su", "Coming soon on")}
              name="App Store"
            />
          </div>
        </div>
      </section>

      {/* ───────── Règles et contact ───────── */}
      <section className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-14 text-[13px] text-[#f3eee4]/60 md:flex-row md:items-center md:justify-between">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {legal.map((slug) => (
            <li key={slug}>
              <Link href={`/moov/${slug}`} className="transition-colors hover:text-[#f3eee4]">
                {moovPageTitle(slug, locale)}
              </Link>
            </li>
          ))}
        </ul>
        {/* Contact public : l'e-mail seulement, jamais le numéro (propriétaire, 26/11/2026). */}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="transition-colors hover:text-[#f3eee4]">
          {SUPPORT_EMAIL}
        </a>
      </section>
    </div>
  );
}

/** Liste « Pour qui ? » : petit libellé orange, puis une ligne par public. */
function AudienceList({
  label,
  items,
  children,
}: {
  label: string;
  items: { id: string; who: string; what: string }[];
  children?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[13px] text-[#ff7d00]">{label}</p>
      <ul className="mt-5">
        {items.map((item) => (
          <li key={item.who} id={item.id} className="scroll-mt-24 border-t border-[#f3eee4]/10 py-5">
            <h3 className="text-lg font-semibold">{item.who}</h3>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-[#f3eee4]/75">{item.what}</p>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}

/** Bouton de magasin d'applications : pictogramme + deux lignes. Sans lien → grisé, pas cliquable. */
function StoreButton({
  href,
  icon,
  small,
  name,
  outline = false,
}: {
  href: string | null;
  icon: React.ReactNode;
  small: string;
  name: string;
  /** Contour crème sur fond noir (hero) au lieu du bouton sable plein. */
  outline?: boolean;
}) {
  const body = (
    <>
      <span className="size-7 shrink-0">{icon}</span>
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[11px]">{small}</span>
        <span className="text-[17px] font-semibold">{name}</span>
      </span>
    </>
  );
  const base = "inline-flex min-w-52 items-center gap-3 rounded-xl px-5 py-3 transition-opacity";
  if (!href) {
    return (
      <span aria-disabled className={`${base} cursor-default border border-[#f3eee4]/20 text-[#f3eee4]/55`}>
        {body}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${outline ? "border border-[#f3eee4]/60 text-[#f3eee4] hover:bg-[#f3eee4]/10" : "bg-[#e2dcce] text-[#000000] hover:opacity-85"}`}
    >
      {body}
    </a>
  );
}

/**
 * Montage du hero : deux photos en fond, deux téléphones (vraies captures de l'app,
 * langue de la page) et deux étiquettes de trajet. Sur mobile, version plus petite.
 */
function HeroVisual({
  lang,
  labels,
}: {
  lang: "fr" | "it" | "en";
  labels: { route: string; note: string }[];
}) {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[44rem] aspect-[5/4] select-none">
      {/* Photos (assets/brand de l'app : si.jpeg → moto, app.jpeg → remise), voile noir par-dessus. */}
      <HeroPhoto src="/moov/hero/moto.webp" className="left-0 top-[18%] h-[60%] w-[40%]" position="object-[52%_center]" />
      <HeroPhoto src="/moov/hero/remise.webp" className="right-0 bottom-[2%] h-[48%] w-[38%]" position="object-[45%_center]" />

      {/* Téléphones */}
      <Phone src={`/moov/hero/departs-${lang}.webp`} className="left-[30%] top-[4%] w-[26%] -rotate-[4deg]" />
      <Phone src={`/moov/hero/livreurs-${lang}.webp`} className="right-[24%] top-[14%] w-[27%] rotate-[3deg]" />

      {/* Étiquettes de trajet */}
      <RouteTag className="left-[14%] top-[12%]" route={labels[0].route} note={labels[0].note} />
      <RouteTag className="right-0 bottom-[2%]" route={labels[1].route} note={labels[1].note} />
    </div>
  );
}

function HeroPhoto({ src, className, position = "object-center" }: { src: string; className: string; position?: string }) {
  return (
    <div className={`absolute overflow-hidden rounded-3xl shadow-2xl shadow-black/80 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className={`size-full object-cover ${position}`} />
      {/* Ombre noire : voile léger partout, plus dense sur les bords. */}
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.75)_100%)]" />
    </div>
  );
}

function Phone({ src, className }: { src: string; className: string }) {
  return (
    <div className={`absolute rounded-[2rem] border border-[#f3eee4]/15 bg-[#000000] p-1.5 shadow-2xl shadow-black/70 ${className}`}>
      <div className="relative overflow-hidden rounded-[1.6rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="block w-full" />
        <span className="absolute left-1/2 top-2 h-4 w-[34%] -translate-x-1/2 rounded-full bg-[#000000]" />
      </div>
    </div>
  );
}

function RouteTag({ route, note, className }: { route: string; note: string; className: string }) {
  return (
    <div className={`absolute flex items-center gap-2.5 rounded-xl bg-[#e2dcce] px-3.5 py-2.5 text-[#000000] shadow-xl shadow-black/50 ${className}`}>
      <span className="grid size-8 place-items-center rounded-lg bg-[#ff7d00]">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z" />
          <path d="M3 7.5 12 12l9-4.5M12 12v9" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[12px] text-[#000000]/65">{note}</span>
        <span className="text-[14px] font-semibold">{route}</span>
      </span>
    </div>
  );
}

function GooglePlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-full" fill="currentColor">
      <path d="M3.6 1.8c-.3.3-.4.7-.4 1.2v18c0 .5.1.9.4 1.2l.1.1L13.8 12.2v-.2L3.7 1.7l-.1.1Z" />
      <path d="m17.2 15.6-3.4-3.4v-.2l3.4-3.4.1.1 4 2.3c1.1.6 1.1 1.7 0 2.3l-4 2.3h-.1Z" opacity=".75" />
      <path d="M17.3 15.5 13.8 12 3.6 22.2c.4.4 1 .4 1.7.1l12-6.8" opacity=".55" />
      <path d="M17.3 8.5 5.3 1.7C4.6 1.3 4 1.4 3.6 1.8L13.8 12l3.5-3.5Z" opacity=".9" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-full" fill="currentColor">
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.51 1.25-2.58-.03-.01-2.39-.92-2.4-3.66ZM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.05-.52 2.68-1.28Z" />
    </svg>
  );
}
