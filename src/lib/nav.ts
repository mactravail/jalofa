export type NavLink = { href: string; label: string };

export const NAV_LINKS: NavLink[] = [
  // Les boutiques de couture (l'ancien accueil, déplacé le 27/11/2026).
  { href: "/boutiques", label: "JALOFA Couture" },
  { href: "/modeles?category=homme", label: "Homme" },
  { href: "/modeles?category=femme", label: "Femme" },
  // JALOFA AFRIQUE : les habits africains, homme et femme (page `/afrique`).
  { href: "/afrique", label: "JALOFA AFRIQUE" },
  // JALOFA EUROPE : les créations des ateliers européens (cf. `lib/europe.ts`).
  { href: "/europe", label: "JALOFA EUROPE" },
  // Chaussures sur mesure — masqué pour l'instant, on y reviendra plus tard.
  // La page et le configurateur restent en place ; il suffit de décommenter.
  // { href: "/homme/chaussures-sur-mesure/personnaliser", label: "Chaussures" },
  { href: "/tissus", label: "Tissus" },
  { href: "/tailleurs", label: "Tailleurs" },
  { href: "/inspiration", label: "Inspiration" },
];

// The header is deliberately short, so the footer keeps the pages that would
// otherwise have no entry point.
//
// Les « Abonnements pros » ne figurent plus ici : JALOFA est gratuit pour les
// tailleurs (aucun abonnement, aucune commission). La page `/abonnements` reste
// en place, non liée, pour un retour éventuel des forfaits.
//
// Plus de « Vendeurs » (2026-11-20) : JALOFA est le seul vendeur de tissus.
export const FOOTER_LINKS: NavLink[] = [
  ...NAV_LINKS,
  { href: "/modeles", label: "Tous les modèles" },
  // La FAQ n'est plus affichée sur l'accueil : on y accède depuis le footer.
  { href: "/faq", label: "Questions fréquentes (FAQ)" },
];

// L'app mobile Jalofa Moov (envoi de colis) : sa page et ses règles, dont les
// textes viennent de la base de l'app (src/lib/logistic/public-content.ts).
export const FOOTER_MOOV_LINKS: NavLink[] = [
  { href: "/moov", label: "Découvrir l'app" },
  { href: "/moov/conditions", label: "Conditions de l'app" },
  { href: "/moov/termes-livreur", label: "Termes livreur" },
  { href: "/moov/confidentialite", label: "Confidentialité de l'app" },
  { href: "/moov/objets-interdits", label: "Objets interdits" },
];

// Pages légales, regroupées dans la barre basse du footer.
export const FOOTER_LEGAL_LINKS: NavLink[] = [
  { href: "/conditions", label: "Conditions générales" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/cookies", label: "Cookies" },
];
