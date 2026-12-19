"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { readConsent, subscribeConsent } from "@/lib/consent";
import { META_PIXEL_ENABLED, META_PIXEL_ID, trackMeta, trackMetaCustom, type MetaStandardEvent } from "@/lib/meta-pixel";

/**
 * Pixel Meta pour mesurer les publicités Facebook / Instagram (19/12/2026).
 *
 * - seulement si NEXT_PUBLIC_META_PIXEL_ID est posée et si le visiteur a
 *   accepté (bandeau cookies, /cookies) ; un refus après coup coupe l'envoi
 *   (`fbq('consent', 'revoke')`) ;
 * - jamais dans l'admin ni dans les espaces des pros ;
 * - « PageView » à chaque page, « DownloadApp » à chaque clic vers Google Play
 *   ou l'App Store (avec la boutique choisie).
 */

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };

function isPrivateArea(path: string): boolean {
  const p = path.replace(/^\/(it|en)(?=\/|$)/, "") || "/";
  return p.startsWith("/admin") || p.startsWith("/tailleur/espace") || p.startsWith("/vendeur/espace") || p.startsWith("/logistic/commercial");
}

/** Code officiel de Meta (fbevents.js), écrit sans chaîne injectée. */
function loadPixel(): Fbq {
  const w = window as unknown as { fbq?: Fbq; _fbq?: Fbq };
  if (w.fbq) return w.fbq;
  const queue: unknown[] = [];
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) (fbq.callMethod as (...a: unknown[]) => void)(...args);
    else queue.push(args);
  } as Fbq & { push?: Fbq; loaded?: boolean; version?: string };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = queue;
  w.fbq = fbq;
  w._fbq = fbq;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  fbq("init", META_PIXEL_ID);
  return fbq;
}

export function MetaPixel() {
  const pathname = usePathname();
  const allowed = useSyncExternalStore(
    subscribeConsent,
    () => readConsent() === "all",
    () => false,
  );
  const loaded = useRef(false);

  // Accord retiré après coup : plus rien ne part.
  useEffect(() => {
    if (!loaded.current) return;
    const fbq = (window as unknown as { fbq?: Fbq }).fbq;
    fbq?.("consent", allowed ? "grant" : "revoke");
  }, [allowed]);

  useEffect(() => {
    if (!META_PIXEL_ENABLED || !allowed || !pathname || isPrivateArea(pathname)) return;
    const fbq = loadPixel();
    loaded.current = true;
    fbq("track", "PageView");
  }, [pathname, allowed]);

  // Clics vers les boutiques d'applications.
  useEffect(() => {
    if (!META_PIXEL_ENABLED || !allowed) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.href;
      const store = href.includes("play.google.com")
        ? "google_play"
        : href.includes("apps.apple.com")
          ? "app_store"
          : null;
      if (store) trackMetaCustom("DownloadApp", { store, page: window.location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [allowed]);

  return null;
}

/** À placer dans un écran de réussite : envoie l'événement une seule fois. */
export function MetaEvent({ name, params }: { name: MetaStandardEvent; params?: Record<string, unknown> }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackMeta(name, params);
  }, [name, params]);
  return null;
}
