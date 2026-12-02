"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

// Bouton « Copier le code » de la page de parrainage (Jalofa Logistic).
export function CopyCodeButton({
  code,
  label,
  copiedLabel,
}: {
  code: string;
  label: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Presse-papiers refusé (ancien navigateur) : le code reste lisible à l'écran.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#000000]/25 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[#000000]/5"
    >
      {copied ? (
        <Check className="size-4 text-[#e85d00]" aria-hidden />
      ) : (
        <Copy className="size-4" aria-hidden />
      )}
      {copied ? copiedLabel : label}
    </button>
  );
}
