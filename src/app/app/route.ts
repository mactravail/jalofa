import { NextResponse, type NextRequest } from "next/server";

import { getMoovConfig } from "@/lib/logistic/public-content";

/**
 * jalofa.com/app : lien court pour les publicités (Meta, TikTok, WhatsApp,
 * affiches), demande du propriétaire (19/12/2026). Le visiteur ne voit pas le
 * site : Android → Google Play, iPhone / iPad → App Store, ordinateur → /moov.
 *
 * Les paramètres utm_source / utm_medium / utm_campaign / utm_content passent
 * à Google Play (`referrer`) : Play Console les montre dans « Acquisition ».
 * Ex. : https://jalofa.com/app?utm_source=facebook&utm_medium=ads&utm_campaign=moov
 */

const PLAY_DEFAULT = "https://play.google.com/store/apps/details?id=com.jalofa.logistic";
const APP_STORE_DEFAULT = "https://apps.apple.com/app/id6844474154";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export const dynamic = "force-dynamic";

function playUrl(base: string, params: URLSearchParams): string {
  const referrer = new URLSearchParams();
  for (const k of UTM_KEYS) {
    const v = params.get(k)?.slice(0, 100);
    if (v) referrer.set(k, v);
  }
  if (!referrer.has("utm_source")) referrer.set("utm_source", "jalofa_app_link");
  const url = new URL(base);
  url.searchParams.set("referrer", referrer.toString());
  return url.toString();
}

/** Navigateur intégré de Facebook, Instagram ou Messenger. */
const IN_APP = /FBAN|FBAV|FB_IAB|FB4A|Instagram|Messenger/i;

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Android dans l'app Facebook / Instagram (20/12/2026 : 106 visites du store
 * depuis une pub, 0 installation) : un lien https://play.google.com y ouvre la
 * fiche dans le navigateur de Facebook, où Google demande de se connecter avant
 * d'installer. On ouvre donc l'app Play Store elle-même (market://), avec la
 * fiche web en secours et un bouton si le téléphone bloque l'ouverture auto.
 */
function openPlayStorePage(webUrl: string): NextResponse {
  const web = new URL(webUrl);
  const market = `market://details?${web.searchParams.toString()}`;
  const intent =
    `intent://details?${web.searchParams.toString()}` +
    `#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=${encodeURIComponent(webUrl)};end`;
  const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Jalofa Moov</title>
<style>
body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;background:#141414;color:#F3EEE4;font:16px/1.4 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}
a.b{display:block;width:100%;max-width:320px;padding:16px;border-radius:999px;background:#F3EEE4;color:#000;font-weight:600;text-decoration:none}
a.l{color:#F3EEE4;opacity:.7}
</style></head>
<body>
<p><b>Jalofa Moov</b><br>Ouverture de Google Play…</p>
<a class="b" href="${escapeHtml(market)}">Installer sur Google Play</a>
<a class="l" href="${escapeHtml(webUrl)}">Ouvrir la page Google Play</a>
<script>
(function(){
  var m=${JSON.stringify(market)}, i=${JSON.stringify(intent)};
  try{ window.location.href=m; }catch(e){}
  setTimeout(function(){ if(!document.hidden){ try{ window.location.href=i; }catch(e){} } }, 800);
})();
</script>
</body></html>`;
  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", Vary: "User-Agent" },
  });
}

export async function GET(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  let target: string;

  if (/android/i.test(ua)) {
    const config = await getMoovConfig();
    target = playUrl(config.storeUrl ?? PLAY_DEFAULT, request.nextUrl.searchParams);
    if (IN_APP.test(ua)) return openPlayStorePage(target);
  } else if (/iphone|ipad|ipod/i.test(ua)) {
    const config = await getMoovConfig();
    target = config.appStoreUrl ?? APP_STORE_DEFAULT;
  } else {
    const url = request.nextUrl.clone();
    url.pathname = "/moov";
    url.search = "";
    target = url.toString();
  }

  const res = NextResponse.redirect(target, 302);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Vary", "User-Agent");
  return res;
}
