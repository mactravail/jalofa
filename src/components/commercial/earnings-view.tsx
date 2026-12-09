"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { DashboardSummary, Earning, EarningKind } from "@/lib/commercial/types";
import { fcfa, percent, shortDate } from "@/lib/commercial/format";
import { cn } from "@/lib/utils";
import { EarningBadge } from "./badges";
import { Card, Chip, Empty, KIND_META, Money } from "./ui";

const FILTERS: (EarningKind | "all")[] = ["all", "commission", "activation", "review", "tier"];
const PAGE = 15;

export function EarningsView({ earnings, names, summary, periodWord }: { earnings: Earning[]; names: Record<string, string>; summary: DashboardSummary; periodWord: string }) {
  const [kind, setKind] = useState<EarningKind | "all">("all");
  const [more, setMore] = useState(false);
  const list = useMemo(() => (kind === "all" ? earnings : earnings.filter((e) => e.kind === kind)), [earnings, kind]);
  const shown = more ? list : list.slice(0, PAGE);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="grid grid-cols-2 gap-3">
        <Card className="min-w-0 p-3 sm:p-4">
          <p className="text-xs text-[#141414]/55">Validé {periodWord}</p>
          <Money value={fcfa(summary.validatedFcfa)} className="mt-1 block text-[clamp(16px,5vw,20px)] font-semibold" />
        </Card>
        <Card className="min-w-0 p-3 sm:p-4">
          <p className="text-xs text-[#141414]/55">En attente</p>
          <Money value={fcfa(summary.pendingFcfa)} className="mt-1 block text-[clamp(16px,5vw,20px)] font-semibold text-[#b35300]" />
        </Card>
      </div>

      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {FILTERS.map((k) => (
          <Chip key={k} active={kind === k} onClick={() => { setKind(k); setMore(false); }}>
            {k === "all" ? "Tout" : KIND_META[k].short}
          </Chip>
        ))}
      </div>

      <div className="mt-4">
        {list.length === 0 ? (
          <Empty>Aucun gain sur cette période.</Empty>
        ) : (
          <Card className="divide-y divide-[#141414]/[0.06] overflow-hidden">
            {shown.map((e) => <EarningItem key={e.id} e={e} name={e.referralId ? names[e.referralId] : undefined} />)}
          </Card>
        )}
        {list.length > PAGE && (
          <button type="button" onClick={() => setMore(!more)} className="mt-3 h-12 w-full rounded-full bg-white text-sm font-semibold ring-1 ring-[#141414]/10">
            {more ? "Voir moins" : `Voir les ${list.length} gains`}
          </button>
        )}
      </div>
    </div>
  );
}

function EarningItem({ e, name }: { e: Earning; name?: string }) {
  const [open, setOpen] = useState(false);
  const Icon = KIND_META[e.kind].icon;
  const isCom = e.kind === "commission";
  const title = isCom ? (name ?? "") : e.label.split(" · ")[0];
  const sub = isCom ? e.label : e.label.split(" · ")[1] ?? "";

  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-[#141414]/[0.02]">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl", e.status === "pending" ? "bg-[#ff7d00]/12 text-[#b35300]" : "bg-[#141414]/[0.05]")}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{title}</span>
          <span className="block truncate text-xs text-[#141414]/50">{sub ? `${sub} · ` : ""}{shortDate(e.validatedAt ?? e.occurredAt)}</span>
        </span>
        <span className="flex flex-col items-end gap-1">
          <Money value={`+${fcfa(e.amountFcfa)}`} className={cn("text-[15px] font-semibold", e.status === "rejected" && "text-[#141414]/35 line-through")} />
          <EarningBadge status={e.status} />
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-[#141414]/30 transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div className="px-4 pb-4 pl-[68px]">
          <dl className="space-y-1.5 rounded-2xl bg-[#f4f1eb] p-4 text-sm">
            {isCom ? (
              <>
                <Line k="Montant de la course" v={fcfa(e.courseAmountFcfa!)} />
                <Line
                  k={`Commission Jalofa Moov (${Math.round((e.jalofaCommissionFcfa! / Math.max(1, e.courseAmountFcfa!)) * 100)} %)`}
                  v={fcfa(e.jalofaCommissionFcfa!)}
                />
                <Line k="Votre taux" v={percent(e.ratePercent!)} />
                <div className="my-2 border-t border-[#141414]/10" />
                <Line k="Votre gain net" v={fcfa(e.amountFcfa)} strong />
              </>
            ) : (
              <>
                <Line k={KIND_META[e.kind].label} v={`${fcfa(e.amountFcfa)} fixe`} strong />
              </>
            )}
          </dl>
          <p className="mt-2 text-xs text-[#141414]/55">{e.detail}</p>
        </div>
      )}
    </div>
  );
}

function Line({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className={strong ? "font-semibold" : "text-[#141414]/65"}>{k}</dt>
      <dd className={cn("tabular-nums", strong && "font-semibold text-[#b35300]")}>{v}</dd>
    </div>
  );
}
