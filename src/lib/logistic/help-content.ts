import type { Locale } from "@/lib/i18n/config";
import { pickText } from "@/lib/i18n/pick";
import { delayLabel, type MoovConfig } from "@/lib/logistic/public-content";
import { PICKUP_POINTS_OPEN } from "@/lib/logistic/pickup-points";

/**
 * Contenu de jalofa.com/moov/aide (15/12/2026) : tout le service Jalofa Moov,
 * expliqué par sujet. Texte fixe, à relire quand une règle change ; la
 * commission et les délais viennent des Réglages de l'admin (MoovConfig).
 * Les montants du parrainage ne sont pas écrits ici : ils se règlent dans
 * l'admin et l'app les affiche.
 */

export type HelpItem = {
  q: string;
  /** Étapes numérotées. */
  steps?: string[];
  /** Liste à puces. */
  list?: string[];
  /** Paragraphes, après les étapes ou la liste. */
  a?: string[];
  link?: { href: string; label: string };
};
export type HelpGroup = { id: string; title: string; items: HelpItem[] };

export function moovHelp(locale: Locale, config: MoovConfig): HelpGroup[] {
  const pick = pickText(locale);
  // Espaces insécables du français : jamais de « ? » ou de guillemet seul à la ligne.
  const t = (fr: string, it: string, en: string) =>
    pick(fr.replace(/ ([?!:;»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0"), it, en);
  const pct = String(Number(config.commissionPercent.toFixed(2))).replace(".", locale === "en" ? "." : ",");
  const delay = delayLabel(config.payoutDelayDays, locale);
  // Exemple : ce que reçoit le livreur pour une course à 10 000 FCFA.
  const share = String(Math.round(10000 * (1 - config.commissionPercent / 100))).replace(
    /\B(?=(\d{3})+$)/g,
    locale === "en" ? "," : locale === "it" ? "." : " ",
  );
  const local = config.responseLocalMinutes;
  const trip = config.responseTripHours;
  const europe = config.responseTripEuropeHours;

  return [
    {
      id: "service",
      title: t("Le service", "Il servizio", "The service"),
      items: [
        {
          q: t("Qu'est-ce que Jalofa Moov ?", "Cos'è Jalofa Moov?", "What is Jalofa Moov?"),
          a: [
            t(
              "Une application qui met en relation ceux qui ont un colis à envoyer et ceux qui font déjà le trajet : un livreur dans la ville, ou un voyageur (GP) qui a de la place dans sa valise ou sa voiture.",
              "Un'app che mette in contatto chi ha un pacco da spedire e chi fa già il tragitto: un corriere in città, o un viaggiatore (GP) con spazio in valigia o in auto.",
              "An app that connects people with a parcel to send and people already making the trip: a courier in town, or a traveller (GP) with room in their suitcase or car.",
            ),
            t(
              "Les livreurs sont indépendants : ils fixent leur prix et acceptent ou refusent librement. Jalofa vérifie leur identité, garde l'argent jusqu'à la livraison et vous aide en cas de problème.",
              "I corrieri sono indipendenti: decidono il loro prezzo e accettano o rifiutano liberamente. Jalofa verifica la loro identità, tiene i soldi fino alla consegna e ti aiuta in caso di problemi.",
              "Couriers are independent: they set their price and freely accept or decline. Jalofa checks their identity, holds the money until delivery and helps you if there is a problem.",
            ),
          ],
        },
        {
          q: t("Que puis-je faire avec l'app ?", "Cosa posso fare con l'app?", "What can I do with the app?"),
          list: [
            t("Faire livrer un colis dans votre ville", "Far consegnare un pacco nella tua città", "Have a parcel delivered in your town"),
            t("Envoyer un colis dans une autre ville ou un autre pays", "Spedire un pacco in un'altra città o in un altro paese", "Send a parcel to another city or country"),
            t("Publier une annonce et recevoir les prix des livreurs", "Pubblicare un annuncio e ricevere i prezzi dei corrieri", "Post a listing and receive prices from couriers"),
            t("Faire transporter un meuble ou un petit déménagement", "Far trasportare un mobile o un piccolo trasloco", "Have furniture or a small move transported"),
            t("Porter les colis des autres et gagner de l'argent", "Portare i pacchi degli altri e guadagnare", "Carry other people's parcels and earn money"),
          ],
        },
        {
          q: t("Où est-ce que ça marche ?", "Dove funziona?", "Where does it work?"),
          a: [
            t(
              "En ville au Sénégal (Dakar et d'autres villes), entre villes du Sénégal, entre le Sénégal et l'étranger dans les deux sens (Paris ↔ Dakar), et entre villes d'Europe (Milan → Rome). Tout dépend des livreurs et voyageurs disponibles sur votre trajet.",
              "In città in Senegal (Dakar e altre città), tra città del Senegal, tra il Senegal e l'estero nei due sensi (Parigi ↔ Dakar) e tra città d'Europa (Milano → Roma). Tutto dipende dai corrieri e viaggiatori disponibili sul tuo tragitto.",
              "In town in Senegal (Dakar and other cities), between cities in Senegal, between Senegal and abroad in both directions (Paris ↔ Dakar), and between cities in Europe (Milan → Rome). It all depends on the couriers and travellers available on your route.",
            ),
          ],
        },
        {
          q: t("Qui peut l'utiliser ?", "Chi può usarla?", "Who can use it?"),
          a: [
            t(
              "Tout le monde : particuliers, diaspora, boutiques, vendeurs en ligne, ateliers, entreprises. L'inscription est gratuite. Un seul compte suffit pour envoyer et pour porter des colis.",
              "Tutti: privati, diaspora, negozi, venditori online, laboratori, aziende. L'iscrizione è gratuita. Basta un solo account per spedire e per portare pacchi.",
              "Everyone: individuals, the diaspora, shops, online sellers, workshops, businesses. Sign-up is free. One account is enough to send and to carry parcels.",
            ),
          ],
        },
      ],
    },
    {
      id: "envoyer",
      title: t("Envoyer un colis", "Spedire un pacco", "Send a parcel"),
      items: [
        {
          q: t("Comment publier une annonce ?", "Come pubblico un annuncio?", "How do I post a listing?"),
          steps: [
            t("Appuyez sur le gros bouton de l'accueil, « Demander une livraison ».", "Tocca il grande pulsante della home, «Richiedi una consegna».", "Tap the big button on the home screen, “Request a delivery”."),
            t("Décrivez l'objet et ajoutez une photo de chaque paquet (10 au plus).", "Descrivi l'oggetto e aggiungi una foto di ogni pacco (massimo 10).", "Describe the item and add a photo of each package (10 at most)."),
            t("Indiquez la taille, le poids, les adresses et la date souhaitée.", "Indica dimensioni, peso, indirizzi e data desiderata.", "Enter the size, weight, addresses and preferred date."),
            t("Proposez votre prix si vous le souhaitez, puis publiez.", "Se vuoi, proponi il tuo prezzo, poi pubblica.", "Offer your own price if you wish, then post."),
            t("Les livreurs de la zone vous font une offre. Vous en choisissez une et vous payez.", "I corrieri della zona ti fanno un'offerta. Ne scegli una e paghi.", "Couriers in the area make you an offer. You choose one and pay."),
          ],
        },
        {
          q: t("Comment publier une annonce en sécurité ?", "Come pubblico un annuncio in sicurezza?", "How do I post a listing safely?"),
          list: [
            t(
              "N'écrivez pas votre numéro de téléphone ni votre adresse précise dans le texte de l'annonce.",
              "Non scrivere il tuo numero di telefono né il tuo indirizzo preciso nel testo dell'annuncio.",
              "Do not write your phone number or exact address in the listing text.",
            ),
            t(
              "Vérifiez vos photos : pas de visage, de document ni d'étiquette avec votre nom ou votre adresse.",
              "Controlla le foto: niente volti, documenti o etichette con il tuo nome o indirizzo.",
              "Check your photos: no faces, documents or labels showing your name or address.",
            ),
            t(
              "Ne payez jamais en dehors de l'app, même pour un prix plus bas. Sinon, votre argent n'est pas protégé.",
              "Non pagare mai fuori dall'app, nemmeno per un prezzo più basso. Altrimenti i tuoi soldi non sono protetti.",
              "Never pay outside the app, even for a lower price. Otherwise your money is not protected.",
            ),
          ],
          a: [
            t(
              "L'app vous demande les adresses dans des cases à part : les livreurs ne voient que la ville ou le quartier. L'adresse est donnée au livreur que vous choisissez.",
              "L'app ti chiede gli indirizzi in campi separati: i corrieri vedono solo la città o il quartiere. L'indirizzo è dato al corriere che scegli.",
              "The app asks for addresses in separate fields: couriers only see the city or area. The address is given to the courier you choose.",
            ),
          ],
        },
        {
          q: t("Comment choisir un voyageur qui part bientôt ?", "Come scelgo un viaggiatore in partenza?", "How do I choose a traveller leaving soon?"),
          steps: [
            t("Sur l'accueil, ouvrez « Départs à venir ».", "Nella home, apri «Prossime partenze».", "On the home screen, open “Upcoming departures”."),
            t("Filtrez par trajet ou par date, puis choisissez un départ.", "Filtra per tragitto o per data, poi scegli una partenza.", "Filter by route or date, then choose a departure."),
            t("Donnez le poids, la taille, le contenu et une photo du colis.", "Indica peso, dimensioni, contenuto e una foto del pacco.", "Give the weight, size, contents and a photo of the parcel."),
            t("Indiquez le destinataire et envoyez la demande. Vous ne payez rien à ce moment.", "Indica il destinatario e invia la richiesta. In questo momento non paghi nulla.", "Enter the recipient and send the request. You pay nothing at this point."),
            t("Le livreur accepte : vous avez 1 heure pour payer dans l'app.", "Il corriere accetta: hai 1 ora per pagare nell'app.", "The courier accepts: you have 1 hour to pay in the app."),
          ],
        },
        {
          q: t("Et pour un déménagement ?", "E per un trasloco?", "What about moving home?"),
          a: [
            t(
              "Publiez une annonce. Écrivez ce qu'il faut déplacer, l'étage, s'il y a un ascenseur et si vous avez besoin d'aide pour porter. Ajoutez une photo de chaque meuble : le livreur saura quel véhicule prendre et quel prix proposer.",
              "Pubblica un annuncio. Scrivi cosa c'è da spostare, il piano, se c'è l'ascensore e se ti serve aiuto per portare. Aggiungi una foto di ogni mobile: il corriere saprà che veicolo usare e che prezzo proporre.",
              "Post a listing. Write what needs moving, the floor, whether there is a lift and whether you need help carrying. Add a photo of each piece: the courier will know which vehicle to bring and what price to offer.",
            ),
          ],
        },
        {
          q: t("Personne ne fait mon trajet, que faire ?", "Nessuno fa il mio tragitto, che faccio?", "Nobody is making my trip, what can I do?"),
          list: [
            t(
              "Demandez à être averti : vous recevez une notification dès qu'un voyageur publie ce trajet.",
              "Chiedi di essere avvisato: ricevi una notifica appena un viaggiatore pubblica quel tragitto.",
              "Ask to be alerted: you get a notification as soon as a traveller posts that route.",
            ),
            t("Publiez une annonce : les livreurs de la zone la voient.", "Pubblica un annuncio: i corrieri della zona lo vedono.", "Post a listing: couriers in the area will see it."),
          ],
        },
        {
          q: t("Qu'est-ce qu'un envoi en deux étapes ?", "Cos'è una spedizione in due tappe?", "What is a two-leg shipment?"),
          a: [
            t(
              "Pour un Paris → Mbour, un voyageur peut porter le colis jusqu'à Thiès, puis un livreur local l'apporte à Mbour. Vous choisissez les deux, vous payez une seule fois et vous avez un seul code de livraison.",
              "Per un Parigi → Mbour, un viaggiatore può portare il pacco fino a Thiès, poi un corriere locale lo porta a Mbour. Scegli entrambi, paghi una sola volta e hai un solo codice di consegna.",
              "For Paris → Mbour, a traveller can carry the parcel to Thiès, then a local courier takes it to Mbour. You choose both, pay once and have a single delivery code.",
            ),
          ],
        },
        {
          q: t("Que faut-il pour envoyer dans un autre pays ?", "Cosa serve per spedire in un altro paese?", "What do I need to send to another country?"),
          list: [
            t("Votre carte d'identité ou votre passeport, en photo", "La foto della tua carta d'identità o del passaporto", "A photo of your ID card or passport"),
            t("Un selfie où vous tenez la pièce", "Un selfie in cui tieni il documento", "A selfie of you holding it"),
            t("Votre numéro de téléphone confirmé", "Il tuo numero di telefono confermato", "Your confirmed phone number"),
          ],
          a: [
            t(
              "C'est obligatoire, pour protéger le livreur qui passe la frontière avec votre colis. Vous le faites une seule fois, dans Profil → Ma pièce d'identité.",
              "È obbligatorio, per proteggere il corriere che passa la frontiera con il tuo pacco. Lo fai una sola volta, in Profilo → Il mio documento.",
              "This is required, to protect the courier who crosses the border with your parcel. You only do it once, in Profile → My ID.",
            ),
          ],
        },
        {
          q: t("Combien de temps le livreur a-t-il pour répondre ?", "Quanto tempo ha il corriere per rispondere?", "How long does the courier have to reply?"),
          list: [
            t(`En ville : ${local} minutes`, `In città: ${local} minuti`, `In town: ${local} minutes`),
            t(`Voyage en Europe : ${europe} heures`, `Viaggio in Europa: ${europe} ore`, `Trip within Europe: ${europe} hours`),
            t(`Autre voyage : ${trip} heures`, `Altro viaggio: ${trip} ore`, `Other trips: ${trip} hours`),
          ],
          a: [
            t(
              "Le délai peut être plus court si le départ est proche. Sans réponse, la demande s'arrête : vous n'avez rien payé et vous choisissez quelqu'un d'autre.",
              "Il tempo può essere più breve se la partenza è vicina. Senza risposta, la richiesta si chiude: non hai pagato nulla e scegli un'altra persona.",
              "The time may be shorter if the departure is close. With no reply, the request ends: you have paid nothing and can choose someone else.",
            ),
          ],
        },
      ],
    },
    {
      id: "objets",
      title: t("Tailles et objets", "Dimensioni e oggetti", "Sizes and items"),
      items: [
        {
          q: t("Quelle taille choisir ?", "Che dimensione scelgo?", "Which size should I choose?"),
          list: [
            t("Petit : enveloppe, 30 × 20 × 5 cm", "Piccolo: busta, 30 × 20 × 5 cm", "Small: envelope, 30 × 20 × 5 cm"),
            t("Moyen : boîte à chaussures, 35 × 25 × 15 cm", "Medio: scatola da scarpe, 35 × 25 × 15 cm", "Medium: shoebox, 35 × 25 × 15 cm"),
            t("Grand : valise cabine, 55 × 40 × 20 cm", "Grande: valigia da cabina, 55 × 40 × 20 cm", "Large: cabin suitcase, 55 × 40 × 20 cm"),
            t("Très grand : grande valise, 80 × 50 × 30 cm", "Molto grande: valigia grande, 80 × 50 × 30 cm", "Extra large: large suitcase, 80 × 50 × 30 cm"),
            t(
              "Encombrant (vélo, armoire, canapé, frigo) : par une annonce",
              "Ingombrante (bici, armadio, divano, frigo): con un annuncio",
              "Bulky (bike, wardrobe, sofa, fridge): through a listing",
            ),
          ],
          a: [t("Vous pouvez aussi donner les mesures exactes.", "Puoi anche indicare le misure esatte.", "You can also give the exact measurements.")],
        },
        {
          q: t("Pourquoi une photo de l'objet ?", "Perché una foto dell'oggetto?", "Why a photo of the item?"),
          a: [
            t(
              "Le livreur voit ce qu'il va porter avant d'accepter. La photo n'est pas publique : seuls l'équipe Jalofa et les livreurs concernés la voient.",
              "Il corriere vede cosa porterà prima di accettare. La foto non è pubblica: la vedono solo il team Jalofa e i corrieri interessati.",
              "The courier sees what they will carry before accepting. The photo is not public: only the Jalofa team and the couriers concerned see it.",
            ),
          ],
        },
        {
          q: t("Qu'est-ce qui est interdit ?", "Cosa è vietato?", "What is prohibited?"),
          a: [
            t(
              "Drogues, armes, explosifs, produits inflammables ou toxiques, argent liquide, objets volés ou contrefaits, animaux vivants, et tout ce que la loi interdit. En avion s'ajoutent par exemple les batteries seules et les aliments frais.",
              "Droghe, armi, esplosivi, prodotti infiammabili o tossici, contanti, oggetti rubati o contraffatti, animali vivi e tutto ciò che la legge vieta. In aereo si aggiungono, per esempio, le batterie sfuse e gli alimenti freschi.",
              "Drugs, weapons, explosives, flammable or toxic products, cash, stolen or counterfeit goods, live animals, and anything prohibited by law. By plane, loose batteries and fresh food are also prohibited, for example.",
            ),
            t(
              "Le livreur peut demander à voir le contenu et refuser le colis : la course est alors annulée et vous êtes remboursé.",
              "Il corriere può chiedere di vedere il contenuto e rifiutare il pacco: la consegna viene annullata e sei rimborsato.",
              "The courier can ask to see the contents and refuse the parcel: the job is then cancelled and you are refunded.",
            ),
          ],
          link: { href: "/moov/objets-interdits", label: t("Liste complète", "Elenco completo", "Full list") },
        },
      ],
    },
    {
      id: "paiement",
      title: t("Prix et paiement", "Prezzi e pagamento", "Prices and payment"),
      items: [
        {
          q: t("Comment le prix est-il fixé ?", "Come si decide il prezzo?", "How is the price set?"),
          a: [
            t(
              "Chaque livreur fixe son prix au kilo, parfois avec un prix minimum par course. L'app calcule le total pour votre poids et vous le montre avant de choisir. Pour une annonce, chaque livreur vous propose un prix pour tout.",
              "Ogni corriere decide il suo prezzo al chilo, a volte con un prezzo minimo per consegna. L'app calcola il totale per il tuo peso e te lo mostra prima di scegliere. Per un annuncio, ogni corriere ti propone un prezzo complessivo.",
              "Each courier sets their price per kilo, sometimes with a minimum price per job. The app works out the total for your weight and shows it before you choose. For a listing, each courier offers you one overall price.",
            ),
            config.serviceFeePercent > 0
              ? t(
                  "Les frais de service sont affichés avant le paiement.",
                  "Le spese di servizio sono mostrate prima del pagamento.",
                  "Service fees are shown before payment.",
                )
              : t("Aucun frais n'est ajouté au prix affiché.", "Nessun costo viene aggiunto al prezzo mostrato.", "No fees are added to the price shown."),
          ],
        },
        {
          q: t("Quand et comment payer ?", "Quando e come si paga?", "When and how do I pay?"),
          list: [
            t("En FCFA : Wave, Orange Money ou carte bancaire", "In FCFA: Wave, Orange Money o carta", "In CFA francs: Wave, Orange Money or bank card"),
            t("En euros : carte bancaire, Apple Pay ou Google Pay", "In euro: carta, Apple Pay o Google Pay", "In euros: bank card, Apple Pay or Google Pay"),
          ],
          a: [
            t(
              "Vous payez dans l'app, seulement après l'accord du livreur et dans l'heure qui suit. Sinon la demande est annulée, sans frais.",
              "Paghi nell'app, solo dopo il sì del corriere ed entro un'ora. Altrimenti la richiesta viene annullata, senza costi.",
              "You pay in the app, only once the courier has accepted and within the hour. Otherwise the request is cancelled, at no cost.",
            ),
          ],
        },
        {
          q: t("Où va mon argent ?", "Dove vanno i miei soldi?", "Where does my money go?"),
          a: [
            t(
              "Jalofa le garde bloqué jusqu'à la livraison. Le livreur n'est payé qu'après son travail. Ne payez jamais en dehors de l'app, même si on vous le demande.",
              "Jalofa li tiene bloccati fino alla consegna. Il corriere è pagato solo dopo il suo lavoro. Non pagare mai fuori dall'app, anche se te lo chiedono.",
              "Jalofa holds it until delivery. The courier is paid only after their work. Never pay outside the app, even if asked to.",
            ),
          ],
        },
        {
          q: t("Puis-je annuler et être remboursé ?", "Posso annullare ed essere rimborsato?", "Can I cancel and get a refund?"),
          list: [
            t(
              "Avant de payer : vous annulez quand vous voulez, il n'y a rien à rembourser.",
              "Prima di pagare: annulli quando vuoi, non c'è nulla da rimborsare.",
              "Before paying: cancel whenever you like, there is nothing to refund.",
            ),
            t(
              "Le livreur annule après votre paiement : vous êtes remboursé en entier.",
              "Il corriere annulla dopo il pagamento: sei rimborsato per intero.",
              "The courier cancels after you paid: you are refunded in full.",
            ),
            t(
              "Vous avez payé et vous changez d'avis : l'annulation n'est plus possible dans l'app. Signalez un problème, nous regardons avec vous.",
              "Hai pagato e cambi idea: non si può più annullare nell'app. Segnala un problema e lo vediamo insieme.",
              "You have paid and change your mind: you can no longer cancel in the app. Report a problem and we will look at it with you.",
            ),
          ],
        },
      ],
    },
    {
      id: "livraison",
      title: t("Suivi et livraison", "Monitoraggio e consegna", "Tracking and delivery"),
      items: [
        {
          q: t("Comment suivre mon colis ?", "Come seguo il mio pacco?", "How do I track my parcel?"),
          a: [
            t(
              "Ouvrez l'envoi dans l'app : vous voyez où il en est, de la demande à la livraison. Après le paiement, le numéro du livreur s'affiche pour l'appeler.",
              "Apri la spedizione nell'app: vedi a che punto è, dalla richiesta alla consegna. Dopo il pagamento compare il numero del corriere per chiamarlo.",
              "Open the shipment in the app: you can see its progress, from request to delivery. After payment, the courier's number appears so you can call them.",
            ),
          ],
        },
        {
          q: t("À quoi sert le code de livraison ?", "A cosa serve il codice di consegna?", "What is the delivery code for?"),
          a: [
            t(
              "C'est un code à 4 chiffres que vous recevez après le paiement. Envoyez-le au destinataire. Il le donne au livreur quand il a le colis en main : cela prouve que la livraison est faite.",
              "È un codice di 4 cifre che ricevi dopo il pagamento. Invialo al destinatario. Lo dà al corriere quando ha il pacco in mano: prova che la consegna è avvenuta.",
              "It is a 4-digit code you receive after payment. Send it to the recipient. They give it to the courier once they have the parcel in hand: it proves the delivery is done.",
            ),
            t(
              "Ne le donnez jamais au livreur avant la remise du colis.",
              "Non darlo mai al corriere prima della consegna del pacco.",
              "Never give it to the courier before the parcel is handed over.",
            ),
          ],
        },
        {
          q: t("Je suis le destinataire, que dois-je faire ?", "Sono il destinatario, cosa devo fare?", "I am the recipient, what do I need to do?"),
          a: [
            t(
              "Rien à installer et rien à payer. Vérifiez le colis à son arrivée, puis donnez au livreur le code que l'expéditeur vous a envoyé.",
              "Niente da installare e niente da pagare. Controlla il pacco quando arriva, poi dai al corriere il codice che ti ha inviato il mittente.",
              "Nothing to install and nothing to pay. Check the parcel when it arrives, then give the courier the code the sender sent you.",
            ),
          ],
        },
        {
          q: t("Retard, colis abîmé ou perdu ?", "Ritardo, pacco danneggiato o perso?", "Late, damaged or lost parcel?"),
          a: [
            t(
              "Ouvrez l'envoi et appuyez sur « Signaler un problème ». Décrivez ce qui se passe : l'équipe Jalofa reçoit votre message et peut bloquer le versement au livreur pendant qu'elle vérifie.",
              "Apri la spedizione e tocca «Segnala un problema». Descrivi cosa succede: il team Jalofa riceve il tuo messaggio e può bloccare il versamento al corriere mentre verifica.",
              "Open the shipment and tap “Report a problem”. Describe what is happening: the Jalofa team receives your message and can hold the courier's payout while it checks.",
            ),
          ],
        },
        {
          q: t("Comment noter un livreur ?", "Come valuto un corriere?", "How do I rate a courier?"),
          a: [
            t(
              "Après la livraison, donnez de 1 à 5 étoiles et un commentaire si vous voulez. Vous pouvez aussi mettre le livreur en favori : vous le retrouvez dans l'onglet « Voyageurs ».",
              "Dopo la consegna, dai da 1 a 5 stelle e un commento se vuoi. Puoi anche mettere il corriere tra i preferiti: lo ritrovi nella scheda «Viaggiatori».",
              "After delivery, give 1 to 5 stars and a comment if you like. You can also add the courier to your favourites: you will find them in the “Travellers” tab.",
            ),
          ],
        },
      ],
    },
    {
      id: "porter",
      title: t("Porter des colis", "Portare pacchi", "Carry parcels"),
      items: [
        {
          q: t("Comment m'inscrire ?", "Come mi iscrivo?", "How do I sign up?"),
          steps: [
            t("Remplissez le formulaire, dans l'app ou sur ce site.", "Compila il modulo, nell'app o su questo sito.", "Fill in the form, in the app or on this site."),
            t("Ajoutez votre pièce d'identité (recto et verso) et un selfie avec elle.", "Aggiungi il tuo documento (fronte e retro) e un selfie con il documento.", "Add your ID (front and back) and a selfie holding it."),
            t("Jalofa vérifie et valide votre compte. En cas de refus, vous voyez le motif et vous corrigez.", "Jalofa verifica e convalida il tuo account. In caso di rifiuto, vedi il motivo e correggi.", "Jalofa checks and approves your account. If it is declined, you see why and can correct it."),
          ],
          a: [
            t(
              "Il faut avoir 18 ans ou plus, une pièce d'identité valide et un smartphone. Vous utilisez votre propre moyen de transport.",
              "Servono 18 anni compiuti, un documento d'identità valido e uno smartphone. Usi il tuo mezzo di trasporto.",
              "You must be 18 or over, with a valid ID and a smartphone. You use your own means of transport.",
            ),
          ],
          link: { href: "/moov/porter-des-colis", label: t("S'inscrire", "Iscriviti", "Sign up") },
        },
        {
          q: t("Je livre en ville, comment recevoir des courses ?", "Consegno in città, come ricevo le consegne?", "I deliver in town, how do I get jobs?"),
          a: [
            t(
              "Choisissez vos zones de récupération et de destination, fixez votre prix au kilo, puis passez « En ligne ». Vous recevez seulement les demandes qui correspondent à vos zones.",
              "Scegli le zone di ritiro e di destinazione, decidi il prezzo al chilo, poi passa «Online». Ricevi solo le richieste che corrispondono alle tue zone.",
              "Choose your pickup and destination zones, set your price per kilo, then go “Online”. You only receive requests that match your zones.",
            ),
          ],
        },
        {
          q: t("Je voyage, comment proposer mes kilos ?", "Viaggio, come propongo i miei chili?", "I'm travelling, how do I offer my kilos?"),
          a: [
            t(
              "Onglet « Voyages » → « Nouveau voyage » : le trajet, les dates, puis vos kilos libres et votre prix.",
              "Scheda «Viaggi» → «Nuovo viaggio»: il tragitto, le date, poi i chili liberi e il prezzo.",
              "“Trips” tab → “New trip”: the route, the dates, then your free kilos and your price.",
            ),
            t(
              "Vous faites souvent le même trajet ? Répétez-le chaque jour, chaque semaine ou certains jours : les départs se publient tout seuls. Vous pouvez mettre en pause ou arrêter quand vous voulez.",
              "Fai spesso lo stesso tragitto? Ripetilo ogni giorno, ogni settimana o in certi giorni: le partenze si pubblicano da sole. Puoi mettere in pausa o fermare quando vuoi.",
              "Do you often make the same trip? Repeat it every day, every week or on certain days: departures are posted automatically. You can pause or stop whenever you like.",
            ),
          ],
        },
        {
          q: t("Comment répondre à une annonce ?", "Come rispondo a un annuncio?", "How do I answer a listing?"),
          a: [
            t(
              "Ouvrez « Annonces de colis » : regardez les photos, la taille et le trajet. Acceptez le prix du client ou proposez le vôtre. S'il vous choisit et paie, la course est à vous.",
              "Apri «Annunci di pacchi»: guarda le foto, le dimensioni e il tragitto. Accetta il prezzo del cliente o proponi il tuo. Se ti sceglie e paga, la consegna è tua.",
              "Open “Parcel listings”: look at the photos, the size and the route. Accept the customer's price or offer your own. If they choose you and pay, the job is yours.",
            ),
          ],
        },
        {
          q: t("Comment se passe une course ?", "Come si svolge una consegna?", "How does a job work?"),
          steps: [
            t("Vous acceptez ou refusez la demande, librement.", "Accetti o rifiuti la richiesta, liberamente.", "You freely accept or decline the request."),
            t("Vous attendez le paiement du client. Ne partez pas avant.", "Aspetti il pagamento del cliente. Non partire prima.", "You wait for the customer's payment. Do not set off before."),
            t("Vous récupérez le colis et vérifiez le contenu.", "Ritiri il pacco e controlli il contenuto.", "You pick up the parcel and check the contents."),
            t("Vous livrez et saisissez le code du destinataire.", "Consegni e inserisci il codice del destinatario.", "You deliver and enter the recipient's code."),
          ],
          a: [
            t(
              "Un empêchement ? Vous pouvez annuler avant d'avoir récupéré le colis, en donnant un motif.",
              "Un imprevisto? Puoi annullare prima di aver ritirato il pacco, indicando un motivo.",
              "Something came up? You can cancel before picking up the parcel, giving a reason.",
            ),
          ],
        },
        {
          q: t("Combien je gagne ?", "Quanto guadagno?", "How much do I earn?"),
          a: [
            t(
              `Votre prix, moins ${pct} % de commission Jalofa. Pour une course à 10 000 FCFA, vous recevez ${share} FCFA. Les frais Wave, Orange Money et carte sont compris : rien d'autre n'est retiré.`,
              `Il tuo prezzo, meno il ${pct} % di commissione Jalofa. Per una consegna da 10.000 FCFA, ricevi ${share} FCFA. Le spese di Wave, Orange Money e carta sono comprese: non viene tolto altro.`,
              `Your price, minus a ${pct}% Jalofa commission. For a 10,000 CFA franc job, you receive ${share} CFA francs. Wave, Orange Money and card fees are included: nothing else is taken off.`,
            ),
          ],
        },
        {
          q: t("Quand suis-je payé ?", "Quando vengo pagato?", "When do I get paid?"),
          list: [
            t(`En FCFA : ${delay} après la livraison, sur Wave ou Orange Money`, `In FCFA: ${delay} dopo la consegna, su Wave o Orange Money`, `In CFA francs: ${delay} after delivery, by Wave or Orange Money`),
            t("En euros : le lundi qui suit la livraison, par virement bancaire", "In euro: il lunedì successivo alla consegna, con bonifico", "In euros: the Monday after delivery, by bank transfer"),
          ],
          a: [
            t(
              "Indiquez votre numéro ou votre IBAN dans votre profil, sous « Mon argent ». Votre zone décide de la monnaie de vos voyages : Afrique en FCFA, Europe et International en euros. Les courses en ville sont toujours en FCFA.",
              "Indica il tuo numero o il tuo IBAN nel profilo, sotto «I miei soldi». La tua zona decide la valuta dei tuoi viaggi: Africa in FCFA, Europa e Internazionale in euro. Le consegne in città sono sempre in FCFA.",
              "Enter your number or IBAN in your profile, under “My money”. Your zone sets the currency of your trips: Africa in CFA francs, Europe and International in euros. Jobs in town are always in CFA francs.",
            ),
          ],
        },
        ...(PICKUP_POINTS_OPEN ? [
        {
          q: t("Comment devenir point de récupération ?", "Come divento punto di ritiro?", "How do I become a pickup point?"),
          a: [
            t(
              "Votre maison, votre boutique ou votre lieu de travail peut garder les colis du quartier et les remettre à leurs destinataires. Chaque colis remis est payé. Nous ouvrons les points ville par ville, après avoir vérifié le lieu et votre pièce d'identité.",
              "Casa tua, il tuo negozio o il tuo luogo di lavoro può custodire i pacchi del quartiere e consegnarli ai destinatari. Ogni pacco consegnato è pagato. Apriamo i punti città per città, dopo aver verificato il luogo e il tuo documento.",
              "Your home, shop or workplace can keep the neighbourhood's parcels and hand them to their recipients. Every parcel handed over is paid. We open pickup points city by city, after checking the place and your ID.",
            ),
          ],
          link: { href: "/moov/point-de-recuperation", label: t("Gains et conditions", "Guadagni e condizioni", "Earnings and conditions") },
        },
        ] : []),
        {
          q: t("Que veut dire le rond bleu après un nom ?", "Cosa significa il cerchio blu dopo un nome?", "What does the blue circle after a name mean?"),
          a: [
            t(
              "Ce livreur est certifié par Jalofa. Nous donnons nous-mêmes cette distinction à certains livreurs validés.",
              "Quel corriere è certificato da Jalofa. Siamo noi a dare questo riconoscimento ad alcuni corrieri convalidati.",
              "That courier is certified by Jalofa. We give this recognition ourselves to certain approved couriers.",
            ),
          ],
        },
      ],
    },
    {
      id: "securite",
      title: t("Sécurité", "Sicurezza", "Safety"),
      items: [
        {
          q: t("Les livreurs sont-ils vérifiés ?", "I corrieri sono verificati?", "Are couriers verified?"),
          a: [
            t(
              "Oui. Aucun livreur ne reçoit de course avant que Jalofa ait contrôlé sa pièce d'identité.",
              "Sì. Nessun corriere riceve consegne prima che Jalofa abbia controllato il suo documento d'identità.",
              "Yes. No courier receives a job before Jalofa has checked their ID.",
            ),
          ],
        },
        {
          q: t("Pourquoi me demande-t-on ma pièce d'identité pour envoyer ?", "Perché mi chiedono un documento per spedire?", "Why am I asked for ID to send a parcel?"),
          a: [
            t(
              "Pour protéger les livreurs. Pour un envoi entre deux pays, elle est obligatoire. Dans un même pays, elle est facultative, mais sans elle les livreurs voient que vous n'êtes pas vérifié et peuvent refuser.",
              "Per proteggere i corrieri. Per una spedizione tra due paesi è obbligatorio. Nello stesso paese è facoltativo, ma senza documento i corrieri vedono che non sei verificato e possono rifiutare.",
              "To protect couriers. For a shipment between two countries, it is required. Within the same country it is optional, but without it couriers see that you are not verified and may decline.",
            ),
            t(
              "Seule l'équipe Jalofa voit les photos de votre pièce, jamais le livreur.",
              "Solo il team Jalofa vede le foto del tuo documento, mai il corriere.",
              "Only the Jalofa team sees the photos of your ID, never the courier.",
            ),
          ],
          link: { href: "/moov/confidentialite", label: t("Confidentialité", "Privacy", "Privacy") },
        },
        {
          q: t("Comment éviter les arnaques ?", "Come evito le truffe?", "How do I avoid scams?"),
          list: [
            t("Payez seulement dans l'app.", "Paga solo nell'app.", "Pay only in the app."),
            t("Donnez le code de livraison seulement à la remise du colis.", "Dai il codice di consegna solo quando ricevi il pacco.", "Give the delivery code only when the parcel is handed over."),
            t("Ne donnez votre mot de passe à personne.", "Non dare la tua password a nessuno.", "Never share your password with anyone."),
            t("Un doute ? Signalez un problème depuis l'envoi.", "Un dubbio? Segnala un problema dalla spedizione.", "Not sure? Report a problem from the shipment."),
          ],
        },
      ],
    },
    {
      id: "compte",
      title: t("Mon compte", "Il mio account", "My account"),
      items: [
        {
          q: t("Comment passer de client à livreur ?", "Come passo da cliente a corriere?", "How do I switch from customer to courier?"),
          a: [
            t(
              "Dans votre profil, appuyez sur « Porter des colis » et faites votre demande. Une fois validé, un bouton vous fait passer du mode client au mode livreur, avec le même compte.",
              "Nel tuo profilo, tocca «Porta pacchi» e invia la richiesta. Una volta convalidato, un pulsante ti fa passare dalla modalità cliente alla modalità corriere, con lo stesso account.",
              "In your profile, tap “Carry parcels” and send your request. Once approved, a button switches you between customer mode and courier mode, with the same account.",
            ),
          ],
        },
        {
          q: t("Espace Afrique ou Europe ?", "Spazio Africa o Europa?", "Africa or Europe space?"),
          a: [
            t(
              "L'espace Afrique montre les livraisons au Sénégal et les voyages vers ou depuis le Sénégal. L'espace Europe montre les trajets en Europe, en euros. Changez dans Profil → Mon espace.",
              "Lo spazio Africa mostra le consegne in Senegal e i viaggi da o verso il Senegal. Lo spazio Europa mostra i tragitti in Europa, in euro. Cambia in Profilo → Il mio spazio.",
              "The Africa space shows deliveries in Senegal and trips to or from Senegal. The Europe space shows routes in Europe, in euros. Switch in Profile → My space.",
            ),
          ],
        },
        {
          q: t("Dans quelles langues est l'app ?", "In quali lingue è l'app?", "Which languages is the app in?"),
          a: [
            t(
              "Français, italien et anglais. L'app suit la langue de votre téléphone ; vous pouvez la changer sur l'accueil.",
              "Francese, italiano e inglese. L'app segue la lingua del telefono; puoi cambiarla nella home.",
              "French, Italian and English. The app follows your phone's language; you can change it on the home screen.",
            ),
          ],
        },
        ...(config.referralEnabled
          ? [
              {
                q: t("Comment inviter un ami ?", "Come invito un amico?", "How do I invite a friend?"),
                a: [
                  t(
                    "Profil → Inviter un ami : partagez votre code. Il compte quand votre ami a terminé sa première livraison, comme client ou comme livreur. Les récompenses du moment sont affichées dans l'app.",
                    "Profilo → Invita un amico: condividi il tuo codice. Conta quando il tuo amico ha concluso la sua prima consegna, come cliente o come corriere. I premi del momento sono mostrati nell'app.",
                    "Profile → Invite a friend: share your code. It counts once your friend has completed their first delivery, as a customer or a courier. Current rewards are shown in the app.",
                  ),
                ],
              },
            ]
          : []),
        {
          q: t("Comment supprimer mon compte ?", "Come elimino il mio account?", "How do I delete my account?"),
          a: [
            t(
              "Profil → Info et aide → Supprimer mon compte. Vous pouvez aussi nous écrire.",
              "Profilo → Info e aiuto → Elimina il mio account. Puoi anche scriverci.",
              "Profile → Info and help → Delete my account. You can also write to us.",
            ),
          ],
          link: { href: "/moov/supprimer-mon-compte", label: t("Voir le détail", "Vedi i dettagli", "See details") },
        },
        {
          q: t("Je ne trouve pas une fonction dans l'app", "Non trovo una funzione nell'app", "I can't find a feature in the app"),
          a: [
            t(
              "Mettez l'app à jour depuis Google Play ou l'App Store : les nouveautés arrivent avec la dernière version.",
              "Aggiorna l'app da Google Play o dall'App Store: le novità arrivano con l'ultima versione.",
              "Update the app from Google Play or the App Store: new features come with the latest version.",
            ),
          ],
        },
      ],
    },
    {
      id: "entreprises",
      title: t("Entreprises", "Aziende", "Businesses"),
      items: [
        {
          q: t("J'ai une boutique ou beaucoup d'envois", "Ho un negozio o tante spedizioni", "I have a shop or lots of parcels"),
          a: [
            t(
              "Vous pouvez faire livrer vos clients avec l'app. Pour des envois réguliers ou nombreux, écrivez-nous : nous regardons vos besoins ensemble.",
              "Puoi far consegnare ai tuoi clienti con l'app. Per spedizioni regolari o numerose, scrivici: vediamo insieme le tue esigenze.",
              "You can use the app to deliver to your customers. For regular or large volumes, write to us: we will look at your needs together.",
            ),
          ],
          link: { href: "/moov/entreprises", label: t("Nous écrire", "Scrivici", "Write to us") },
        },
      ],
    },
  ];
}
