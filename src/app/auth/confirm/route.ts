import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { safeRedirect } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * Atterrissage des liens envoyés par e-mail (réinitialisation du mot de passe,
 * confirmation d'adresse des inscriptions faites dans l'app Jalofa Moov).
 *
 * Deux formats acceptés :
 *   - `?token_hash=…&type=recovery` (modèle d'e-mail recommandé : marche même si
 *     le lien est ouvert dans un autre navigateur que celui de la demande) ;
 *   - `?code=…` (modèle Supabase par défaut, flux PKCE).
 * Succès → session ouverte, puis `next` (chemin interne uniquement).
 *
 * Inscription depuis l'app (`next=/`, 02/12/2026) : l'app crée le compte en
 * PKCE, la clé du code reste dans le téléphone, donc l'échange échoue ici.
 * Mais Supabase ne fabrique ce `code` qu'APRÈS avoir confirmé l'adresse : on
 * montre « Adresse confirmée, retournez dans l'app » (et non plus « mot de
 * passe oublié », qui faisait croire à une erreur).
 */
const APP_SIGNUP_NEXT = "/";
const APP_CONFIRMED = "/moov/compte-confirme";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = safeRedirect(searchParams.get("next"), "/mot-de-passe/nouveau");
  const fromAppSignup = next === APP_SIGNUP_NEXT && type !== "recovery";

  const supabase = await createClient();
  let ok = false;

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  if (fromAppSignup) {
    // Un `code` présent = adresse déjà confirmée par Supabase, même si
    // l'échange a échoué. Sans code ni jeton valide : lien expiré ou déjà
    // utilisé (Supabase renvoie alors `error` / `error_code`).
    const confirmed = ok || Boolean(code);
    return NextResponse.redirect(
      new URL(confirmed ? APP_CONFIRMED : `${APP_CONFIRMED}?erreur=lien`, origin),
    );
  }

  if (!ok) {
    return NextResponse.redirect(new URL("/mot-de-passe-oublie?erreur=lien", origin));
  }
  return NextResponse.redirect(new URL(next, origin));
}
