/**
 * Pixel Meta (publicités Facebook / Instagram), demande du propriétaire (19/12/2026).
 *
 * Éteint tant que NEXT_PUBLIC_META_PIXEL_ID n'est pas posée dans Vercel.
 * Ne se charge qu'après « Accepter » dans le bandeau cookies (<MetaPixel />).
 * `trackMeta` ne fait rien si le pixel n'est pas chargé (pas d'accord, pas d'ID).
 */

export const META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").replace(/\D/g, "");

export const META_PIXEL_ENABLED = META_PIXEL_ID.length > 0;

type Fbq = (...args: unknown[]) => void;

/** Événements standard de Meta utilisés par le site. */
export type MetaStandardEvent = "Lead" | "CompleteRegistration" | "Contact";

export function trackMeta(event: MetaStandardEvent, params?: Record<string, unknown>): void {
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (typeof fbq === "function") fbq("track", event, params ?? {});
}

/** Événement propre à Jalofa (ex. « DownloadApp »). */
export function trackMetaCustom(event: string, params?: Record<string, unknown>): void {
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (typeof fbq === "function") fbq("trackCustom", event, params ?? {});
}
