"use client";

import { PendingOutfitReminder } from "@/components/order/pending-outfit-reminder";
import { usePathname } from "@/lib/i18n/navigation";

// Wraps the shared site chrome (header + footer + bottom nav mobile) but hides
// it on the immersive configurator route, so "Créer une tenue" fills the whole
// viewport with no header/footer — the person/preview stays the sole focus
// (Hockerty-style).
export function MainChrome({
  header,
  footer,
  homeFooter,
  bottomNav,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  /** Pied de page de l'accueil (envoi de colis), à la place de celui du site. */
  homeFooter: React.ReactNode;
  /** Rendu côté serveur : la barre dépend du rôle de la personne connectée. */
  bottomNav: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // Aussi « Que coudre avec ce tissu ? » : choisir la tenue sans se disperser.
  const immersive =
    (pathname?.startsWith("/commande/nouvelle") || /^\/tissus\/[^/]+\/tenue/.test(pathname ?? "")) ??
    false;

  // Dans son compte, on est là pour agir : pas de footer du site.
  const inAccount = pathname === "/compte" || pathname?.startsWith("/compte/");

  if (immersive) return <main className="flex-1">{children}</main>;

  // L'accueil et l'inscription « porter des colis » ont leur propre en-tête et
  // pas la barre d'onglets des boutiques : l'en-tête suffit à naviguer.
  // L'accueil n'a pas de pied de page (demande du propriétaire, 28/11/2026).
  // Toutes les pages Jalofa Moov aussi (14/12/2026 : rien de Couture dans Moov).
  if (pathname === "/" || pathname === "/moov" || pathname?.startsWith("/moov/")) {
    return (
      <>
        {header}
        <main className="flex-1">{children}</main>
        {pathname !== "/" && homeFooter}
      </>
    );
  }

  return (
    <>
      {header}
      <main className="flex-1">{children}</main>
      {!inAccount && footer}
      {/* « Votre tenue vous attend » : le tissu choisi pour un sur-mesure laissé en route. */}
      <PendingOutfitReminder />
      {/* La barre est fixe : ce cale évite qu'elle recouvre le bas de la page. */}
      <div aria-hidden className="h-bottom-nav md:hidden" />
      {bottomNav}
    </>
  );
}
