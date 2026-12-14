"use client";

import { useSyncExternalStore } from "react";

import { useLocale } from "@/components/i18n/locale-provider";
import { readConsent, saveConsent, subscribeConsent, type ConsentChoice } from "@/lib/consent";
import { pickText } from "@/lib/i18n/pick";

/** Page /cookies : le choix actuel du visiteur, modifiable à tout moment. */
export function CookieChoice() {
  const t = pickText(useLocale());
  const choice = useSyncExternalStore(subscribeConsent, readConsent, () => null);

  const status =
    choice === "all"
      ? t("Vous avez accepté la mesure d'audience.", "Hai accettato la misurazione delle visite.", "You have accepted visit measurement.")
      : choice === "essential"
        ? t("Vous avez refusé la mesure d'audience.", "Hai rifiutato la misurazione delle visite.", "You have declined visit measurement.")
        : t("Vous n'avez pas encore choisi.", "Non hai ancora scelto.", "You have not chosen yet.");

  const button = (value: ConsentChoice, label: string) => (
    <button
      type="button"
      onClick={() => saveConsent(value)}
      aria-pressed={choice === value}
      className={
        choice === value
          ? "h-11 rounded-xl border border-[#000000] bg-[#000000] px-5 text-sm font-medium text-[#f3eee4]"
          : "h-11 rounded-xl border border-[#000000]/30 px-5 text-sm font-medium text-[#000000] hover:border-[#ff7d00]"
      }
    >
      {label}
    </button>
  );

  return (
    <div className="rounded-2xl border border-[#000000]/15 bg-[#ebe6dc] p-5">
      <p className="text-sm font-medium">{status}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {button("essential", t("Refuser", "Rifiuta", "Decline"))}
        {button("all", t("Accepter", "Accetta", "Accept"))}
      </div>
    </div>
  );
}
