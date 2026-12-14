/**
 * Choix du visiteur sur les cookies et traceurs (bandeau, page /cookies).
 *
 * - "all"       : il accepte aussi la mesure d'audience (<PageTracker />) ;
 * - "essential" : seulement ce qui est nécessaire au site (connexion, panier,
 *                 langue, brouillons de formulaire).
 *
 * Le choix est gardé 6 mois dans le navigateur (recommandation de la CNIL),
 * puis le bandeau revient. Rien n'est envoyé au serveur.
 */

export type ConsentChoice = "all" | "essential";

const CONSENT_KEY = "jalofa-consent";
/** Identifiant de visite de <PageTracker />, effacé si le visiteur refuse. */
const VISITOR_KEY = "jalofa-vid";
const MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000;

/** Envoyé sur `window` quand le choix change (bandeau, page /cookies). */
export const CONSENT_EVENT = "jalofa-consent-change";

export function readConsent(): ConsentChoice | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const { v, at } = JSON.parse(raw) as { v?: unknown; at?: unknown };
    if ((v !== "all" && v !== "essential") || typeof at !== "number") return null;
    if (Date.now() - at > MAX_AGE_MS) return null;
    return v;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice): void {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: choice, at: Date.now() }));
    if (choice === "essential") localStorage.removeItem(VISITOR_KEY);
  } catch {
    /* stockage bloqué : le choix vaut pour cette page seulement */
  }
  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: choice }));
}

/** Pour `useSyncExternalStore` : se réabonne quand le choix change. */
export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener("storage", onChange); // autre onglet
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Côté serveur, aucun choix connu : rien n'est compté, le bandeau attend le navigateur. */
export const SERVER_CONSENT = "unknown" as const;
