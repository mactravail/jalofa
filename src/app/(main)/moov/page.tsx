import type { Metadata } from "next";

import {
  ArrowRight,
  BadgeCheck,
  Bike,
  Briefcase,
  Building2,
  Boxes,
  Car,
  Check,
  Globe,
  HandCoins,
  KeyRound,
  Lock,
  Luggage,
  Mail,
  Megaphone,
  Package,
  Plane,
  Route,
  Scissors,
  ShoppingBag,
  Sofa,
  Store,
  User,
  type LucideIcon,
} from "lucide-react";

import Link from "@/components/i18n/link";
import { getLocale } from "@/lib/i18n/server";
import { pickText } from "@/lib/i18n/pick";
import { getMoovConfig, moovPageTitle, type MoovPageSlug } from "@/lib/logistic/public-content";
import { PICKUP_POINTS_OPEN } from "@/lib/logistic/pickup-points";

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

  // 14/12/2026 (propriétaire : « le hero va bien mais le reste n'est que du texte ;
  // rends-le plus professionnel et facile à lire ») : cartes, icônes au trait,
  // vraies captures de l'app (store/app_store_src/raw, réduites dans public/moov/hero/)
  // et photos de la marque. Trois couleurs : noir, crème, orange.
  // Contenu (même jour) : services, publics (particuliers, boutiques, e-commerce…),
  // objets. Plus de pastille « Bientôt » (propriétaire, 14/12/2026).
  const lang = locale === "it" ? "it" : locale === "en" ? "en" : "fr";

  const intro = [
    t(
      "Jalofa Moov met en relation ceux qui ont un colis à envoyer et ceux qui font déjà le trajet : un livreur dans votre ville, ou un voyageur qui a de la place dans sa valise, par exemple de Paris à Dakar ou de Milan à Rome.",
      "Jalofa Moov mette in contatto chi ha un pacco da spedire e chi fa già il tragitto: un corriere nella tua città, o un viaggiatore con spazio in valigia, per esempio da Parigi a Dakar o da Milano a Roma.",
      "Jalofa Moov connects people who have a parcel to send with people who are already making the trip: a courier in your city, or a traveller with room in their suitcase, for example from Paris to Dakar or from Milan to Rome.",
    ),
  ];
  const introPoints = [
    t("Chaque livreur fixe son prix, sans frais ajoutés", "Ogni corriere decide il suo prezzo, senza costi aggiunti", "Each courier sets their price, no added fees"),
    t("Rien à payer avant son accord", "Non paghi nulla prima del suo sì", "Nothing to pay until they accept"),
    t("Wave, Orange Money, carte, Apple Pay, Google Pay", "Carta, Apple Pay, Google Pay, Wave, Orange Money", "Card, Apple Pay, Google Pay, Wave, Orange Money"),
  ];

  const services: { id: string; icon: LucideIcon; title: string; text: string; details?: string[] }[] = [
    {
      id: "en-ville",
      icon: Bike,
      title: t("Livraison en ville", "Consegna in città", "Delivery in town"),
      text: t(
        "Un livreur à moto, en voiture ou à vélo récupère votre colis et le livre dans la ville. Il répond en 30 minutes.",
        "Un corriere in moto, in auto o in bici ritira il tuo pacco e lo consegna in città. Risponde entro 30 minuti.",
        "A courier by motorbike, car or bike picks up your parcel and delivers it across town. They reply within 30 minutes.",
      ),
    },
    {
      id: "entre-pays",
      icon: Plane,
      title: t("Entre villes et pays", "Tra città e paesi", "Between cities and countries"),
      text: t(
        "Un voyageur ou un GP qui fait déjà le trajet porte votre colis : Paris ↔ Dakar, Milan → Rome, Dakar → Thiès. Prix au kilo.",
        "Un viaggiatore o un GP che fa già il tragitto porta il tuo pacco: Parigi ↔ Dakar, Milano → Roma, Dakar → Thiès. Prezzo al chilo.",
        "A traveller or GP already making the trip carries your parcel: Paris ↔ Dakar, Milan → Rome, Dakar → Thiès. Price per kilo.",
      ),
    },
    {
      id: "deux-etapes",
      icon: Route,
      title: t("Jusqu'à la porte, en deux étapes", "Fino alla porta, in due tappe", "To the door, in two legs"),
      text: t(
        "Paris → Mbour : un voyageur jusqu'à Thiès, puis un livreur local jusqu'à la porte. Un seul paiement, un seul code.",
        "Parigi → Mbour: un viaggiatore fino a Thiès, poi un corriere locale fino alla porta. Un solo pagamento, un solo codice.",
        "Paris → Mbour: a traveller to Thiès, then a local courier to the door. One payment, one code.",
      ),
    },
    {
      id: "annonce",
      icon: Megaphone,
      title: t("Annonce de colis", "Annuncio di pacco", "Parcel listing"),
      text: t(
        "Décrivez votre objet avec une photo, le trajet et la date. Les livreurs de la zone vous proposent leur prix, vous choisissez.",
        "Descrivi il tuo oggetto con una foto, il tragitto e la data. I corrieri della zona ti propongono il loro prezzo, tu scegli.",
        "Describe your item with a photo, the route and the date. Couriers in the area offer their price, you choose.",
      ),
    },
    {
      // 14/12/2026 (propriétaire : « on peut aussi utiliser l'app pour un déménagement ») :
      // c'est l'annonce de colis (10 objets, une photo chacun, jusqu'à armoire / canapé / frigo,
      // en ville ou entre deux villes). Sans « Bientôt » (propriétaire, 14/12/2026).
      id: "demenagement",
      icon: Boxes,
      title: t("Déménagement", "Trasloco", "Moving"),
      text: t(
        "Un studio, quelques meubles, des cartons : publiez une annonce. Des livreurs avec un véhicule adapté vous proposent leur prix, en ville ou d'une ville à l'autre. Dans l'annonce, précisez :",
        "Un monolocale, qualche mobile, degli scatoloni: pubblica un annuncio. Corrieri con un veicolo adatto ti propongono il loro prezzo, in città o da una città all'altra. Nell'annuncio indica:",
        "A studio, a few pieces of furniture, some boxes: post a listing. Couriers with a suitable vehicle offer their price, in town or between cities. In the listing, say:",
      ),
      // Les champs réels de l'annonce (§0.53) ; étage et ascenseur s'écrivent dans la description.
      details: [
        t(
          "Ce qu'il faut déplacer, avec une photo de chaque objet (ex. « canapé 3 places, 2e étage sans ascenseur »)",
          "Cosa c'è da spostare, con una foto di ogni oggetto (es. «divano 3 posti, 2° piano senza ascensore»)",
          "What needs moving, with a photo of each item (e.g. \"3-seater sofa, 2nd floor, no lift\")",
        ),
        t("La taille et le poids approximatif", "Le dimensioni e il peso indicativo", "The size and approximate weight"),
        t("L'adresse de départ et l'adresse d'arrivée", "L'indirizzo di partenza e quello di arrivo", "The pick-up and drop-off addresses"),
        t("Le jour souhaité", "Il giorno che preferisci", "The day you want"),
        t("Votre prix, si vous le souhaitez", "Il tuo prezzo, se vuoi", "Your price, if you wish"),
      ],
    },
  ];

  const sendSteps = [
    t("Indiquez le poids, la taille, le départ et l'arrivée.", "Indica peso, dimensione, partenza e arrivo.", "Enter the weight, the size, the departure and the arrival."),
    t("Comparez les voyageurs disponibles et leurs prix.", "Confronta i viaggiatori disponibili e i loro prezzi.", "Compare the available travellers and their prices."),
    t("Choisissez-en un : il accepte ou refuse votre demande.", "Scegline uno: accetta o rifiuta la tua richiesta.", "Choose one: they accept or decline your request."),
    t("Payez dans l'app après son accord.", "Paga nell'app dopo il suo sì.", "Pay in the app once they accept."),
    t(
      "Le colis est remis au destinataire contre votre code de livraison.",
      "Il pacco viene consegnato al destinatario con il tuo codice di consegna.",
      "The parcel is handed to the recipient in exchange for your delivery code.",
    ),
  ];
  const carrySteps = [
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
  ];

  const senders: { id: string; icon: LucideIcon; who: string; what: string }[] = [
    {
      id: "particuliers",
      icon: User,
      who: t("Particuliers", "Privati", "Individuals"),
      what: t(
        "Un cadeau pour la famille, un objet vendu en ligne, des papiers, un petit déménagement.",
        "Un regalo per la famiglia, un oggetto venduto online, dei documenti, un piccolo trasloco.",
        "A gift for family, an item sold online, documents, a small move.",
      ),
    },
    {
      id: "diaspora",
      icon: Globe,
      who: t("Diaspora", "Diaspora", "Diaspora"),
      what: t(
        "Depuis Paris ou Milan, envoyez au pays. Ou recevez de Dakar ce qui vous manque.",
        "Da Parigi o Milano, spedisci a casa. Oppure ricevi da Dakar quello che ti manca.",
        "From Paris or Milan, send home. Or get what you miss sent from Dakar.",
      ),
    },
    {
      id: "boutiques",
      icon: Store,
      who: t("Boutiques et commerces", "Negozi e commercianti", "Shops and retailers"),
      what: t(
        "Livrez vos clients sans avoir de livreur à vous. Ouvrez un compte Entreprise dans l'app.",
        "Consegna ai tuoi clienti senza avere un corriere tuo. Apri un account Azienda nell'app.",
        "Deliver to your customers without your own courier. Open a Business account in the app.",
      ),
    },
    {
      id: "e-commerce",
      icon: ShoppingBag,
      who: t("E-commerce et vendeurs en ligne", "E-commerce e venditori online", "E-commerce and online sellers"),
      what: t(
        "Vous vendez sur votre site, Instagram ou WhatsApp : chaque commande trouve un livreur, en ville ou vers un autre pays.",
        "Vendi sul tuo sito, su Instagram o WhatsApp: ogni ordine trova un corriere, in città o verso un altro paese.",
        "You sell on your website, Instagram or WhatsApp: every order finds a courier, in town or to another country.",
      ),
    },
    {
      id: "ateliers",
      icon: Scissors,
      who: t("Ateliers et artisans", "Laboratori e artigiani", "Workshops and makers"),
      what: t(
        "Tailleurs, créateurs, traiteurs : la commande est prête, un livreur l'apporte au client.",
        "Sarti, creatori, catering: l'ordine è pronto, un corriere lo porta al cliente.",
        "Tailors, designers, caterers: the order is ready, a courier takes it to the customer.",
      ),
    },
  ];

  const carriers: { id: string; icon: LucideIcon; who: string; what: string; link?: { href: string; label: string } }[] = [
    {
      id: "voyageurs",
      icon: Luggage,
      who: t("Voyageurs et GP", "Viaggiatori e GP", "Travellers and GPs"),
      what: t(
        "Vous partez avec de la place dans la valise : publiez votre trajet et votre prix au kilo.",
        "Parti con spazio in valigia: pubblica il tuo tragitto e il tuo prezzo al chilo.",
        "You're leaving with room in your suitcase: post your route and your price per kilo.",
      ),
    },
    {
      id: "chauffeurs",
      icon: Car,
      who: t("Chauffeurs et livreurs à moto", "Autisti e corrieri in moto", "Drivers and motorbike couriers"),
      what: t(
        "Vous roulez déjà en ville ou entre deux villes : gagnez de l'argent sur chaque course.",
        "Guidi già in città o tra due città: guadagna su ogni consegna.",
        "You already drive in town or between cities: earn money on every job.",
      ),
    },
    {
      id: "points",
      icon: Store,
      who: t("Points de récupération", "Punti di ritiro", "Pickup points"),
      what: t(
        "Maison, boutique ou lieu de travail : gardez les colis du quartier et gagnez sur chaque colis remis.",
        "Casa, negozio o luogo di lavoro: custodisci i pacchi del quartiere e guadagna su ogni pacco consegnato.",
        "Home, shop or workplace: keep your neighbourhood's parcels and earn on each one handed over.",
      ),
      link: { href: "/moov/point-de-recuperation", label: t("Proposer mon lieu", "Proponi il tuo luogo", "Offer my place") },
    },
  ];

  const sizes: { icon: LucideIcon; name: string; example: string }[] = [
    { icon: Mail, name: t("Petit", "Piccolo", "Small"), example: t("Enveloppe, papiers, bijoux", "Busta, documenti, gioielli", "Envelope, documents, jewellery") },
    { icon: Package, name: t("Moyen", "Medio", "Medium"), example: t("Boîte à chaussures, vêtements", "Scatola da scarpe, vestiti", "Shoebox, clothes") },
    { icon: Briefcase, name: t("Grand", "Grande", "Large"), example: t("Valise cabine, carton", "Valigia da cabina, scatolone", "Cabin bag, box") },
    { icon: Luggage, name: t("Très grand", "Molto grande", "Extra large"), example: t("Grande valise", "Valigia grande", "Large suitcase") },
    {
      icon: Sofa,
      name: t("Encombrant", "Ingombrante", "Bulky"),
      example: t("Vélo, armoire, canapé, frigo", "Bici, armadio, divano, frigo", "Bike, wardrobe, sofa, fridge"),
    },
  ];

  const safety: { icon: LucideIcon; title: string; text: string }[] = [
    {
      icon: HandCoins,
      title: t("Payé après son accord", "Paghi dopo il suo sì", "Pay once they accept"),
      text: t(
        "Rien à payer tant que le livreur n'a pas accepté.",
        "Non paghi nulla finché il corriere non ha accettato.",
        "Nothing to pay until the courier has accepted.",
      ),
    },
    {
      icon: Lock,
      title: t("Argent bloqué", "Soldi bloccati", "Money on hold"),
      text: t(
        "Votre argent reste bloqué par Jalofa jusqu'à la livraison.",
        "I tuoi soldi restano bloccati da Jalofa fino alla consegna.",
        "Jalofa holds your money until delivery.",
      ),
    },
    {
      icon: BadgeCheck,
      title: t("Livreurs vérifiés", "Corrieri verificati", "Verified couriers"),
      text: t(
        "Chaque livreur est vérifié sur pièce d'identité.",
        "Ogni corriere è verificato con un documento d'identità.",
        "Every courier is checked against an ID document.",
      ),
    },
    {
      icon: KeyRound,
      title: t("Code de livraison", "Codice di consegna", "Delivery code"),
      text: t(
        "Un code à 4 chiffres prouve que le bon destinataire a reçu le colis.",
        "Un codice di 4 cifre prova che il pacco è arrivato al destinatario giusto.",
        "A 4-digit code proves the right recipient received the parcel.",
      ),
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
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <div className="relative overflow-hidden rounded-3xl border border-[#f3eee4]/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/moov/monde.webp" alt="" className="aspect-[16/10] w-full object-cover" />
        </div>
        <div>
          <Eyebrow>Jalofa Moov</Eyebrow>
          <h2 className={H2}>{t("Qu'est-ce que Jalofa Moov ?", "Cos'è Jalofa Moov?", "What is Jalofa Moov?")}</h2>
          {intro.map((p) => (
            <p key={p} className="mt-6 text-lg leading-relaxed text-[#f3eee4]/75">
              {p}
            </p>
          ))}
          <ul className="mt-8 space-y-3">
            {introPoints.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15px] text-[#f3eee4]/90">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#ff7d00] text-[#000000]">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Nos services ───────── */}
      <section id="services" className="scroll-mt-20 bg-[#0e0e0e]">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <SectionHead
            eyebrow={t("Nos services", "I nostri servizi", "Our services")}
            title={t("Un service pour chaque envoi", "Un servizio per ogni spedizione", "A service for every parcel")}
            lead={t(
              "En ville ou à l'autre bout du monde, vous voyez le prix total avant de choisir.",
              "In città o dall'altra parte del mondo, vedi il prezzo totale prima di scegliere.",
              "In town or across the world, you see the total price before choosing.",
            )}
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {services.map((s, i) => (
              <article
                key={s.id}
                id={s.id}
                className={`${CARD} scroll-mt-24 flex flex-col ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"} ${i === services.length - 1 ? "sm:col-span-2 lg:col-span-3" : ""}`}
              >
                <IconTile icon={s.icon} />
                <h3 className="mt-6 text-xl font-semibold">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#f3eee4]/70">{s.text}</p>
                {s.details && (
                  <ul className="mt-4 space-y-2">
                    {s.details.map((d) => (
                      <li key={d} className="flex items-start gap-2.5 text-[14px] leading-snug text-[#f3eee4]/85">
                        <Check className="mt-0.5 size-4 shrink-0 text-[#ff7d00]" strokeWidth={2.5} />
                        {d}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Comment ça marche ───────── */}
      <section id="comment" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <SectionHead
            eyebrow={t("Comment ça marche", "Come funziona", "How it works")}
            title={t("Simple, du début à la fin", "Semplice, dall'inizio alla fine", "Simple from start to finish")}
          />

          <div className="mt-16 grid items-center gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div>
              <h3 className="text-2xl font-semibold sm:text-3xl">{t("Envoyer un colis", "Spedire un pacco", "Send a parcel")}</h3>
              <Steps steps={sendSteps} />
            </div>
            <PhoneShot src={`/moov/hero/suivi-${lang}.webp`} />
          </div>

          <div id="porter" className="mt-24 grid scroll-mt-24 items-center gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
            <PhoneShot src={`/moov/hero/demandes-${lang}.webp`} className="lg:order-first" />
            <div className="order-first lg:order-none">
              <h3 className="text-2xl font-semibold sm:text-3xl">{t("Porter un colis", "Portare un pacco", "Carry a parcel")}</h3>
              <Steps steps={carrySteps} />
              <div className="mt-10 flex flex-wrap items-center gap-5">
                <Link href="/moov/porter-des-colis" className={BTN}>
                  {t("Porter des colis", "Porta pacchi", "Carry parcels")}
                  <ArrowRight className="size-4" />
                </Link>
                <span className="text-[13px] text-[#f3eee4]/50">
                  {t("18 ans ou plus · pièce d'identité · smartphone", "18+ anni · documento d'identità · smartphone", "18 or over · ID · smartphone")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Pour qui ? ───────── */}
      <section id="pour-qui" className="scroll-mt-20 bg-[#0e0e0e]">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <SectionHead
            eyebrow={t("Pour qui ?", "Per chi?", "Who it's for")}
            title={t("Pour tous ceux qui envoient", "Per tutti quelli che spediscono", "For everyone who sends")}
            lead={t(
              "Particuliers, boutiques, vendeurs en ligne : un seul compte, en ville ou à l'étranger.",
              "Privati, negozi, venditori online: un solo account, in città o all'estero.",
              "Individuals, shops, online sellers: one account, in town or abroad.",
            )}
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {senders.map((a) => (
              <article key={a.id} id={a.id} className={`${CARD} scroll-mt-24`}>
                <IconTile icon={a.icon} />
                <h3 className="mt-6 text-xl font-semibold">{a.who}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#f3eee4]/70">{a.what}</p>
              </article>
            ))}
            <article className="flex flex-col justify-between rounded-2xl bg-[#ff7d00] p-7 text-[#000000]">
              <div>
                <Building2 className="size-7" strokeWidth={1.6} />
                <h3 className="mt-6 text-xl font-semibold">
                  {t("Beaucoup d'envois ?", "Tante spedizioni?", "Lots of parcels?")}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#000000]/75">
                  {t(
                    "Entreprise, boutique ou e-commerce : parlons de vos besoins.",
                    "Azienda, negozio o e-commerce: parliamo delle tue esigenze.",
                    "Business, shop or e-commerce: let's talk about your needs.",
                  )}
                </p>
              </div>
              {/* 14/12/2026 : formulaire (la demande arrive par e-mail à Jalofa) au lieu d'un lien mailto. */}
              <Link
                href="/moov/entreprises"
                className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-[#000000] px-5 py-2.5 text-[15px] font-semibold text-[#f3eee4] transition-opacity hover:opacity-85"
              >
                {t("Nous écrire", "Scrivici", "Write to us")}
                <ArrowRight className="size-4" />
              </Link>
            </article>
          </div>

          {/* Ils portent : bandeau photo */}
          <div className="relative mt-20 overflow-hidden rounded-3xl border border-[#f3eee4]/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/moov/valise.webp" alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#000000] via-[#000000]/85 to-[#000000]/30" />
            <div className="relative grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.1fr] lg:p-16">
              <div>
                <Eyebrow>{t("Ils portent", "Portano", "They carry")}</Eyebrow>
                <h3 className="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
                  {t("Vous partez ? Rentabilisez votre trajet.", "Parti? Fai fruttare il tuo viaggio.", "Travelling? Make your trip pay.")}
                </h3>
                <Link href="/moov/porter-des-colis" className={`${BTN} mt-8`}>
                  {t("Porter des colis", "Porta pacchi", "Carry parcels")}
                  <ArrowRight className="size-4" />
                </Link>
              </div>
              <ul className="grid gap-4 self-end">
                {carriers.filter((c) => c.id !== "points" || PICKUP_POINTS_OPEN).map((c) => (
                  <li key={c.id} id={c.id} className="flex scroll-mt-24 gap-4 rounded-2xl border border-[#f3eee4]/10 bg-[#000000]/60 p-5 backdrop-blur">
                    <IconTile icon={c.icon} />
                    <div>
                      <h4 className="text-lg font-semibold">{c.who}</h4>
                      <p className="mt-1 text-[15px] leading-relaxed text-[#f3eee4]/70">{c.what}</p>
                      {c.link && (
                        <Link href={c.link.href} className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#ff7d00] hover:underline">
                          {c.link.label}
                          <ArrowRight aria-hidden className="size-4" />
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Ce que vous pouvez envoyer ───────── */}
      <section id="objets" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <SectionHead
            eyebrow={t("Tailles", "Dimensioni", "Sizes")}
            title={t("Ce que vous pouvez envoyer", "Cosa puoi spedire", "What you can send")}
            lead={t(
              "De l'enveloppe au canapé. Une photo de l'objet est demandée.",
              "Dalla busta al divano. Serve una foto dell'oggetto.",
              "From an envelope to a sofa. A photo of the item is required.",
            )}
          />
          <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {sizes.map((z, i) => (
              <div key={z.name} className={`${CARD} flex flex-col items-center text-center`}>
                <div className="flex h-16 items-end">
                  <z.icon className="text-[#ff7d00]" style={{ width: 22 + i * 7, height: 22 + i * 7 }} strokeWidth={1.4} />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{z.name}</h3>
                <p className="mt-1.5 text-[14px] leading-snug text-[#f3eee4]/65">{z.example}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[14px] text-[#f3eee4]/60">
            <Link href="/moov/objets-interdits" className="inline-flex items-center gap-1.5 text-[#f3eee4]/85 underline decoration-[#ff7d00] underline-offset-4">
              {t("Voir les objets interdits", "Vedi gli oggetti vietati", "See prohibited items")}
              <ArrowRight className="size-3.5" />
            </Link>
          </p>
        </div>
      </section>

      {/* ───────── Ce qui vous protège ───────── */}
      <section id="securite" className="scroll-mt-20 bg-[#0e0e0e]">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <SectionHead
            eyebrow={t("Sécurité", "Sicurezza", "Safety")}
            title={t("Ce qui vous protège", "Cosa ti protegge", "What protects you")}
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {safety.map((s) => (
              <article key={s.title} className={CARD}>
                <IconTile icon={s.icon} />
                <h3 className="mt-6 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#f3eee4]/70">{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Télécharger l'app ───────── */}
      {/* Google Play = LOGISTIC_PLAY_STORE_URL si posée, sinon la fiche de com.jalofa.logistic.
          App Store = ios_store_url de l'admin ; vide → « Bientôt sur l'App Store », sans lien. */}
      <section id="telecharger" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <div className="relative isolate overflow-hidden rounded-3xl border border-[#f3eee4]/10 bg-[#1b1b1b] px-8 pt-12 sm:px-14 lg:grid lg:grid-cols-[1.3fr_1fr] lg:gap-10 lg:pt-0">
            <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-96 rounded-full bg-[#ff7d00]/20 blur-3xl" />
            <div className="lg:py-16">
              <h2 className={H2}>{t("Tout se passe dans l'app", "Tutto succede nell'app", "It all happens in the app")}</h2>
              <p className="mt-5 max-w-md text-lg text-[#f3eee4]/70">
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
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
            {/* Téléphone coupé par le bas du cadre. */}
            <div className="mx-auto mt-12 h-72 w-60 overflow-hidden sm:h-80 lg:mt-12 lg:h-auto lg:max-h-[26rem]">
              <div className="rounded-t-[2rem] border border-b-0 border-[#f3eee4]/15 bg-[#000000] p-1.5 pb-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/moov/hero/accueil-${lang}.webp`} alt="" className="block w-full rounded-t-[1.6rem]" />
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* ───────── Règles et contact ───────── */}
      <section className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-[#f3eee4]/10 px-6 py-10 text-[13px] text-[#f3eee4]/60 md:flex-row md:items-center md:justify-between">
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


/* ───────── Éléments de mise en page des sections ───────── */

const H2 = "mt-3 text-4xl font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-5xl";
const CARD =
  "rounded-2xl border border-[#f3eee4]/10 bg-[#1b1b1b] p-7 transition-colors hover:border-[#ff7d00]/50";
const BTN =
  "inline-flex items-center gap-2 rounded-full bg-[#e2dcce] px-6 py-3 text-[15px] font-semibold text-[#000000] transition-opacity hover:opacity-85";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[14px] font-medium text-[#ff7d00]">{children}</p>;
}

function SectionHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <div className="max-w-2xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className={H2}>{title}</h2>
      {lead && <p className="mt-5 text-lg leading-relaxed text-[#f3eee4]/70">{lead}</p>}
    </div>
  );
}

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#ff7d00]/12 text-[#ff7d00]">
      <Icon className="size-6" strokeWidth={1.6} />
    </span>
  );
}


/** Étapes numérotées, reliées par un filet vertical. */
function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="mt-8">
      {steps.map((step, i) => (
        <li key={step} className="relative flex gap-5 pb-7 last:pb-0">
          {i < steps.length - 1 && <span aria-hidden className="absolute left-[17px] top-10 bottom-1 w-px bg-[#f3eee4]/15" />}
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#ff7d00] text-[14px] font-semibold text-[#ff7d00]">
            {i + 1}
          </span>
          <p className="pt-1.5 text-[16px] leading-relaxed text-[#f3eee4]/85">{step}</p>
        </li>
      ))}
    </ol>
  );
}

/** Vraie capture de l'app dans un cadre de téléphone, avec une lueur orange derrière. */
function PhoneShot({ src, className = "" }: { src: string; className?: string }) {
  return (
    <div aria-hidden className={`relative mx-auto w-full max-w-[17rem] ${className}`}>
      <div className="absolute inset-x-0 top-1/4 -z-10 mx-auto size-72 rounded-full bg-[#ff7d00]/15 blur-3xl" />
      <div className="rounded-[2.2rem] border border-[#f3eee4]/15 bg-[#000000] p-2 shadow-2xl shadow-black/70">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="block w-full rounded-[1.8rem]" />
      </div>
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
