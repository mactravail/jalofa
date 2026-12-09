"use client";

import { useState } from "react";
import { Check, CheckCheck, Copy } from "lucide-react";
import type { PayoutRow } from "@/lib/commercial/types";
import { PAYOUT_METHOD_LABELS, fcfa, shortDate } from "@/lib/commercial/format";
import { Card, Empty, Money, Title } from "./ui";

export function PayoutsView({ payouts, balanceFcfa }: { payouts: PayoutRow[]; balanceFcfa: number }) {
  const total = payouts.reduce((s, p) => s + p.amountFcfa, 0);
  return (
    <div className="mx-auto max-w-2xl">
      <div className="grid grid-cols-2 gap-3">
        <Card className="min-w-0 bg-[#141414] p-3 text-[#f3eee4] ring-0 sm:p-4">
          <p className="text-xs text-[#f3eee4]/60">Reçu au total</p>
          <Money value={fcfa(total)} className="mt-1 block text-[clamp(16px,5vw,20px)] font-semibold" />
        </Card>
        <Card className="min-w-0 p-3 sm:p-4">
          <p className="text-xs text-[#141414]/55">Prochain versement</p>
          <Money value={fcfa(balanceFcfa)} className="mt-1 block text-[clamp(16px,5vw,20px)] font-semibold text-[#b35300]" />
        </Card>
      </div>

      <div className="mt-6">
        <Title>Historique</Title>
        {payouts.length === 0 ? (
          <Empty>Aucun versement pour l&apos;instant.</Empty>
        ) : (
          <ol className="space-y-3">
            {payouts.map((p) => <PayoutItem key={p.id} p={p} />)}
          </ol>
        )}
      </div>
    </div>
  );
}

function PayoutItem({ p }: { p: PayoutRow }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(p.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignoré */
    }
  }
  return (
    <li>
      <Card className="min-w-0 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium">{PAYOUT_METHOD_LABELS[p.method]}</p>
            <p className="text-xs text-[#141414]/55">{shortDate(p.paidAt)}</p>
          </div>
          <div className="text-right">
            <Money value={fcfa(p.amountFcfa)} className="block text-lg font-semibold" />
            <span className="inline-flex items-center gap-1 rounded-full bg-[#141414] px-2 py-0.5 text-[11px] font-semibold text-[#f3eee4]">
              <CheckCheck className="size-3" aria-hidden />Reçu
            </span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#f4f1eb] px-3 py-2 text-xs">
          <span className="min-w-0 truncate text-[#141414]/60">
            Réf. <span className="font-mono text-[#141414]">{p.reference}</span> · {p.earningCount} gains jusqu&apos;au {shortDate(p.settledUntil)}
          </span>
          <button type="button" onClick={copy} aria-label="Copier la référence" className="flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-[#141414]/5">
            {copied ? <Check className="size-3.5 text-[#b35300]" /> : <Copy className="size-3.5" />}
          </button>
        </div>
      </Card>
    </li>
  );
}
