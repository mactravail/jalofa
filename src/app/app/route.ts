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

export async function GET(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  let target: string;

  if (/android/i.test(ua)) {
    const config = await getMoovConfig();
    target = playUrl(config.storeUrl ?? PLAY_DEFAULT, request.nextUrl.searchParams);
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
