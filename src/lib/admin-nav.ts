import {
  AlarmClock,
  AlertTriangle,
  BadgeCheck,
  Briefcase,
  Bike,
  FileText,
  Gift,
  Inbox,
  Landmark,
  Megaphone,
  Plane,
  Settings2,
  MapPinned,
  Package,
  Send,
  Wallet,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Receipt,
  Truck,
  BarChart3,
  Eye,
  Ban,
  Bell,
  LayoutDashboard,
  Layers,
  MessageCircle,
  MessageSquare,
  OctagonX,
  PackageSearch,
  ShoppingBag,
  Scissors,
  Shirt,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  ThumbsUp,
  Undo2,
  UserCog,
  Users,
} from "lucide-react";

import type { Tone } from "@/components/admin/tones";
import { PICKUP_POINTS_OPEN } from "@/lib/logistic/pickup-points";

/**
 * Le menu de l'espace d'administration — la vigie de la place de marché. Comme
 * l'espace pro (cf. `dashboard-nav`), il est volontairement distinct du site :
 * l'admin surveille et modère, il ne fait pas ses courses. Chaque entrée est
 * une page à part entière — jamais un tableau de bord unique qui défile.
 */

export const ADMIN_ROOT = "/admin";
export const ADMIN_TITLE = "Administration";
/** La boutique de tissus JALOFA (= `DASHBOARD_ROOT.vendor`). */
export const SHOP_ROOT = `${ADMIN_ROOT}/boutique`;

export type AdminNavId =
  | "overview"
  | "stats"
  | "tailorViews"
  | "account"
  | "notifications"
  | "orders"
  | "rejections"
  | "receipts"
  | "shipmentChecks"
  | "cancellations"
  | "refunds"
  | "users"
  | "subscriptions"
  | "tailors"
  | "certifications"
  | "validations"
  | "shopTodo"
  | "shopOngoing"
  | "shopShipping"
  | "shopDone"
  | "shopCancelled"
  | "fabrics"
  | "fabricTips"
  | "sales"
  | "shopPayment"
  | "models"
  | "reviews"
  | "inspiration"
  | "feedback"
  | "satisfaction"
  | "finance"
  | "payouts"
  | "logistic"
  | "logisticDeliveries"
  | "logisticParcelPosts"
  | "logisticCouriers"
  | "logisticSenders"
  | "logisticZones"
  | "logisticPayouts"
  | "logisticFinance"
  | "logisticIncidents"
  | "logisticTrips"
  | "logisticReviews"
  | "logisticReferral"
  | "logisticCommercials"
  | "logisticBusinessRequests"
  | "logisticPickupPoints"
  | "logisticAnnouncements"
  | "logisticTexts"
  | "logisticStats"
  | "logisticSettings";

/** Racine de l'administration Jalofa Logistic (application de livraison). */
export const LOGISTIC_ROOT = `${ADMIN_ROOT}/logistic`;

export type AdminNavItem = {
  id: AdminNavId;
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

export type AdminNavGroup = {
  /** null = groupe de tête, sans intitulé. */
  label: string | null;
  /** Couleur de la rubrique (icônes du menu et en-tête des pages). */
  tone: Tone;
  items: AdminNavItem[];
};

/** Compteurs affichés en pastille dans le menu (ex. commandes en attente). */
export type AdminBadges = Partial<Record<AdminNavId, number>>;

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: null,
    tone: "sky",
    items: [
      {
        id: "overview",
        href: ADMIN_ROOT,
        label: "Vue d'ensemble",
        icon: LayoutDashboard,
      },
      // Visiteurs du site et pages où ils s'arrêtent (`page_views`).
      {
        id: "stats",
        href: `${ADMIN_ROOT}/statistiques`,
        label: "Statistiques",
        icon: BarChart3,
      },
      // Les vues de chaque tailleur : sa page ouverte, les clics sur ses modèles.
      {
        id: "tailorViews",
        href: `${ADMIN_ROOT}/vues`,
        label: "Vues des tailleurs",
        icon: Eye,
      },
      // La cloche : alertes de la place de marché (ex. modèle masqué après commande).
      {
        id: "notifications",
        href: `${ADMIN_ROOT}/notifications`,
        label: "Notifications",
        icon: Bell,
      },
      // Le compte de l'administrateur lui-même : son nom et son mot de passe.
      {
        id: "account",
        href: `${ADMIN_ROOT}/compte`,
        label: "Mon compte",
        icon: UserCog,
      },
    ],
  },
  {
    label: "Marché",
    tone: "emerald",
    items: [
      {
        id: "orders",
        href: `${ADMIN_ROOT}/commandes`,
        label: "Commandes",
        icon: ShoppingBag,
      },
      {
        id: "rejections",
        href: `${ADMIN_ROOT}/refus`,
        label: "Refus",
        icon: Ban,
      },
      {
        id: "receipts",
        href: `${ADMIN_ROOT}/receptions`,
        label: "Colis à confirmer",
        icon: MessageCircle,
      },
      // Le tailleur a reçu un tissu que JALOFA n'a pas déclaré envoyé.
      {
        id: "shipmentChecks",
        href: `${ADMIN_ROOT}/envois`,
        label: "Envois à vérifier",
        icon: PackageSearch,
      },
      {
        id: "cancellations",
        href: `${ADMIN_ROOT}/annulations`,
        label: "Annulations",
        icon: OctagonX,
      },
      {
        id: "refunds",
        href: `${ADMIN_ROOT}/remboursements`,
        label: "Remboursements",
        icon: Undo2,
      },
      {
        id: "users",
        href: `${ADMIN_ROOT}/utilisateurs`,
        label: "Utilisateurs",
        icon: Users,
      },
      {
        id: "feedback",
        href: `${ADMIN_ROOT}/feedback`,
        label: "Retours",
        icon: MessageSquare,
      },
    ],
  },
  {
    // JALOFA est gratuit pour les pros : plus d'abonnements ni de reversements
    // à administrer. Les pages `/admin/abonnements`, `/admin/finances` et
    // `/admin/reversements` restent en place (non liées) pour un retour éventuel
    // des forfaits — voir aussi `src/lib/subscriptions.ts`.
    label: "Prestataires",
    tone: "violet",
    items: [
      {
        // Anti-arnaque : un nouveau pro ne vend qu'une fois validé ici.
        id: "validations",
        href: `${ADMIN_ROOT}/validations`,
        label: "Validations",
        icon: ShieldCheck,
      },
      {
        id: "tailors",
        href: `${ADMIN_ROOT}/tailleurs`,
        label: "Tailleurs",
        icon: Scissors,
      },
      {
        id: "certifications",
        href: `${ADMIN_ROOT}/certifications`,
        label: "Certifications",
        icon: BadgeCheck,
      },
    ],
  },
  {
    // JALOFA est le SEUL vendeur de tissus : l'ancien espace vendeur vit ici.
    // Le compte admin principal est la boutique (`vendors.is_platform`).
    label: "Boutique JALOFA",
    tone: "amber",
    items: [
      {
        id: "fabrics",
        href: `${SHOP_ROOT}/tissus`,
        label: "Tissus",
        icon: Layers,
      },
      {
        // Laize, minimum, toucher et entretien de chaque tissu.
        id: "fabricTips",
        href: `${SHOP_ROOT}/recommandations`,
        label: "Recommandations",
        icon: Sparkles,
      },
      {
        id: "shopTodo",
        href: `${SHOP_ROOT}/a-traiter`,
        label: "Tissus à préparer",
        icon: ClipboardList,
      },
      {
        id: "shopOngoing",
        href: `${SHOP_ROOT}/en-cours`,
        label: "En cours",
        icon: AlarmClock,
      },
      {
        // Les colis de tissu regroupés par ville (client ou atelier).
        id: "shopShipping",
        href: `${SHOP_ROOT}/livraisons`,
        label: "À envoyer",
        icon: Truck,
      },
      {
        id: "shopDone",
        href: `${SHOP_ROOT}/terminees`,
        label: "Livrés",
        icon: CheckCircle2,
      },
      {
        id: "shopCancelled",
        href: `${SHOP_ROOT}/annulees`,
        label: "Annulés",
        icon: Ban,
      },
      {
        id: "sales",
        href: `${SHOP_ROOT}/ventes`,
        label: "Ventes de tissus",
        icon: Receipt,
      },
      {
        // Le numéro Wave/OM où les clients paient leur tissu + frais d'envoi.
        id: "shopPayment",
        href: `${SHOP_ROOT}/paiement`,
        label: "Paiement et livraison",
        icon: CreditCard,
      },
    ],
  },
  {
    // Jalofa Logistic : l'application mobile de livraison (tables `logistic_*`).
    label: "Logistic",
    tone: "orange",
    items: [
      { id: "logistic", href: LOGISTIC_ROOT, label: "Vue Logistic", icon: Truck },
      { id: "logisticDeliveries", href: `${LOGISTIC_ROOT}/envois`, label: "Envois", icon: Package },
      // Demandes de livraison publiées par les clients (≠ « Annonces », les bandeaux de l'app).
      { id: "logisticParcelPosts", href: `${LOGISTIC_ROOT}/annonces-colis`, label: "Annonces de colis", icon: ClipboardList },
      { id: "logisticCouriers", href: `${LOGISTIC_ROOT}/livreurs`, label: "Livreurs", icon: Bike },
      { id: "logisticSenders", href: `${LOGISTIC_ROOT}/expediteurs`, label: "Expéditeurs", icon: Send },
      { id: "logisticPayouts", href: `${LOGISTIC_ROOT}/versements`, label: "Versements", icon: Wallet },
      { id: "logisticFinance", href: `${LOGISTIC_ROOT}/finances`, label: "Finances", icon: Landmark },
      { id: "logisticIncidents", href: `${LOGISTIC_ROOT}/incidents`, label: "Incidents", icon: AlertTriangle },
      { id: "logisticTrips", href: `${LOGISTIC_ROOT}/voyages`, label: "Voyages", icon: Plane },
      { id: "logisticReviews", href: `${LOGISTIC_ROOT}/avis`, label: "Avis", icon: Star },
      { id: "logisticReferral", href: `${LOGISTIC_ROOT}/parrainage`, label: "Parrainage", icon: Gift },
      { id: "logisticCommercials", href: `${LOGISTIC_ROOT}/commerciaux`, label: "Commerciaux", icon: Briefcase },
      { id: "logisticBusinessRequests", href: `${LOGISTIC_ROOT}/demandes-pros`, label: "Demandes pros", icon: Inbox },
      ...(PICKUP_POINTS_OPEN
        ? [{ id: "logisticPickupPoints" as const, href: `${LOGISTIC_ROOT}/points-de-recuperation`, label: "Points de récupération", icon: Store }]
        : []),
      { id: "logisticZones", href: `${LOGISTIC_ROOT}/zones`, label: "Villes et zones", icon: MapPinned },
    ],
  },
  {
    // Piloter l'app mobile sans la recoder ni la republier (migration
    // 20261125000003_admin_control_center.sql du projet Logistic).
    label: "App Jalofa Moov",
    tone: "fuchsia",
    items: [
      { id: "logisticStats", href: `${LOGISTIC_ROOT}/statistiques`, label: "Statistiques", icon: BarChart3 },
      { id: "logisticAnnouncements", href: `${LOGISTIC_ROOT}/annonces`, label: "Annonces", icon: Megaphone },
      { id: "logisticTexts", href: `${LOGISTIC_ROOT}/textes`, label: "Textes de l'app", icon: FileText },
      { id: "logisticSettings", href: `${LOGISTIC_ROOT}/reglages`, label: "Réglages", icon: Settings2 },
    ],
  },
  {
    label: "Catalogue",
    tone: "teal",
    items: [
      {
        id: "models",
        href: `${ADMIN_ROOT}/modeles`,
        label: "Modèles",
        icon: Shirt,
      },
      {
        id: "reviews",
        href: `${ADMIN_ROOT}/avis`,
        label: "Avis",
        icon: Star,
      },
      // « La tenue vous va ? » : Parfaite / Un problème, par prestataire.
      {
        id: "satisfaction",
        href: `${ADMIN_ROOT}/satisfaction`,
        label: "Satisfaction",
        icon: ThumbsUp,
      },
      {
        id: "inspiration",
        href: `${ADMIN_ROOT}/inspiration`,
        label: "Inspiration",
        icon: Sparkles,
      },
    ],
  },
];

/** L'entrée du menu (et sa rubrique) qui correspond à la page ouverte. */
export function findActiveNav(
  pathname: string,
): { item: AdminNavItem; group: AdminNavGroup } | null {
  // Les racines (vue d'ensemble, vue Logistic) ne s'allument que sur elles-mêmes ;
  // sinon la plus longue adresse qui correspond gagne (ex. Avis Logistic ≠ Avis).
  let best: { item: AdminNavItem; group: AdminNavGroup } | null = null;
  for (const group of ADMIN_NAV) {
    for (const item of group.items) {
      const hit =
        item.href === ADMIN_ROOT || item.href === LOGISTIC_ROOT
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
      if (hit && (!best || item.href.length > best.item.href.length)) {
        best = { item, group };
      }
    }
  }
  return best;
}
