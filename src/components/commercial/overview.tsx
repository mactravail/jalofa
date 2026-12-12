"use client";

import { ChevronDown, ChevronRight, MessageCircle, Phone } from "lucide-react";
import type { DashboardSummary, PayoutRow, ReferralRow } from "@/lib/commercial/types";
import { PROFILE_LABELS, fcfa, monthName } from "@/lib/commercial/format";
import { activationCondition, commissionFor } from "@/lib/commercial/rules";
import type { ReferralProfile, RuleSet } from "@/lib/commercial/types";
import { cn } from "@/lib/utils";
import type { Tab } from "./commercial-app";
import type { StatusFilter } from "./referrals-view";
import { Card, KIND_META, Money, Title, initials } from "./ui";

// Teintes des 4 sources dans la barre : noir, orange, gris foncé, gris clair.
const SHADES = ["bg-[#141414]", "bg-[#ff7d00]", "bg-[#141414]/45", "bg-[#141414]/20"];

export function Overview({
  summary: s,
  rows,
  payouts,
  periodWord,
  onGo,
}: {
  summary: DashboardSummary;
  rows: ReferralRow[];
  payouts: PayoutRow[];
  periodWord: string;
  onGo: (tab: Tab, filter?: StatusFilter) => void;
}) {
  const total = s.bySource.reduce((n, x) => n + x.validatedFcfa, 0);
  const ratio = s.registeredCount ? Math.round((s.activeCount / s.registeredCount) * 100) : 0;
  const tierPct = Math.min(100, Math.round((s.tier.newActives / s.tier.threshold) * 100));
  const reached = s.tier.newActives >= s.tier.threshold;
  const toCall = rows.filter((r) => r.followUp).sort((a, b) => (a.followUp === "relaunch" ? -1 : 1) - (b.followUp === "relaunch" ? -1 : 1));
  const lastPayout = payouts[0];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2 lg:items-start">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        {/* Deux chiffres */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="min-w-0 p-3 sm:p-4">
            <p className="text-xs text-[#141414]/55">Filleuls actifs</p>
            <p className="mt-1 text-[clamp(18px,6vw,24px)] font-semibold tabular-nums">
              {s.activeCount}<span className="text-sm font-normal text-[#141414]/45"> / {s.registeredCount}</span>
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#141414]/[0.08]" aria-hidden>
              <div className="h-full rounded-full bg-[#141414]" style={{ width: `${ratio}%` }} />
            </div>
            <p className="mt-2 text-[11px] leading-snug text-[#141414]/45">1 course livrée ou plus {periodWord}</p>
          </Card>
          <button type="button" onClick={() => onGo("versements")} className="min-w-0 text-left">
            <Card className="h-full p-3 transition-shadow hover:shadow-md sm:p-4">
              <p className="text-xs text-[#141414]/55">Déjà versé</p>
              <Money value={fcfa(s.paidFcfa)} className="mt-1 block text-[clamp(18px,6vw,24px)] font-semibold" />
              <p className="mt-3 text-[11px] leading-snug text-[#141414]/45">
                {lastPayout ? `Dernier : ${fcfa(lastPayout.amountFcfa)}` : "Aucun versement"}
              </p>
            </Card>
          </button>
        </div>

        {/* Palier du mois */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Palier de {monthName(s.tier.month)}</p>
              <p className="mt-0.5 text-xs text-[#141414]/55">
                {reached ? "Atteint : versé avec le solde du mois" : `Encore ${s.tier.threshold - s.tier.newActives} nouveaux actifs`}
              </p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#ff7d00]/12 px-2.5 py-1 text-xs font-semibold text-[#b35300] sm:text-sm">+{fcfa(s.tier.bonusFcfa)}</span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#141414]/[0.08]" role="progressbar" aria-valuenow={s.tier.newActives} aria-valuemin={0} aria-valuemax={s.tier.threshold}>
              <div className="h-full rounded-full bg-[#ff7d00] transition-[width] duration-700" style={{ width: `${tierPct}%` }} />
            </div>
            <span className="text-sm font-semibold tabular-nums">{s.tier.newActives}/{s.tier.threshold}</span>
          </div>
        </Card>

        {/* Sources */}
        <section>
          <Title action={<button onClick={() => onGo("gains")} className="flex items-center text-sm font-medium text-[#b35300]">Détail<ChevronRight className="size-4" /></button>}>
            D&apos;où vient mon argent
          </Title>
          <Card className="p-4 sm:p-5">
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-[#141414]/[0.06]" aria-hidden>
              {total > 0 && s.bySource.map((x, i) => x.validatedFcfa > 0 && <div key={x.kind} className={SHADES[i]} style={{ width: `${(x.validatedFcfa / total) * 100}%` }} />)}
            </div>
            <ul className="mt-4 space-y-3.5">
              {s.bySource.map((x, i) => {
                const Icon = KIND_META[x.kind].icon;
                return (
                  <li key={x.kind} className="flex items-center gap-3">
                    <span className="relative flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#141414]/[0.05]">
                      <Icon className="size-[18px]" aria-hidden />
                      <span className={cn("absolute -right-0.5 -top-0.5 size-2.5 rounded-full ring-2 ring-white", SHADES[i])} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{KIND_META[x.kind].label}</p>
                      <p className="text-xs text-[#b35300]">{x.pendingFcfa > 0 ? `+ ${fcfa(x.pendingFcfa)} en attente` : <span className="text-[#141414]/40">rien en attente</span>}</p>
                    </div>
                    <Money value={fcfa(x.validatedFcfa)} className="shrink-0 text-sm font-semibold sm:text-[15px]" />
                  </li>
                );
              })}
            </ul>
          </Card>
        </section>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        {/* À relancer */}
        <section>
          <Title action={toCall.length > 3 && <button onClick={() => onGo("filleuls", "follow-up")} className="flex items-center text-sm font-medium text-[#b35300]">Tous ({toCall.length})<ChevronRight className="size-4" /></button>}>
            À appeler cette semaine
          </Title>
          {toCall.length === 0 ? (
            <Card className="p-5 text-sm text-[#141414]/55">Tous vos inscrits ont fait leur 1re course.</Card>
          ) : (
            <Card className="divide-y divide-[#141414]/[0.06]">
              {toCall.slice(0, 3).map((r) => {
                const phone = r.referral.phone.replace(/\D/g, "");
                return (
                  <div key={r.referral.id} className="flex items-center gap-3 p-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#141414]/[0.06] text-xs font-semibold">{initials(r.referral.name)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{r.referral.name}</p>
                      <p className={cn("truncate text-xs", r.followUp === "relaunch" ? "font-medium text-[#b35300]" : "text-[#141414]/55")}>
                        {r.followUp === "relaunch" ? "À relancer" : r.followUp === "week-1" ? "Semaine 1" : "Semaine 2"} · {PROFILE_LABELS[r.referral.profile]}
                      </p>
                    </div>
                    <a href={`tel:+${phone}`} aria-label={`Appeler ${r.referral.name}`} className="flex size-10 items-center justify-center rounded-full ring-1 ring-[#141414]/15 hover:bg-[#141414]/5"><Phone className="size-4" /></a>
                    <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${r.referral.name}`} className="flex size-10 items-center justify-center rounded-full bg-[#141414] text-[#f3eee4] hover:opacity-90"><MessageCircle className="size-4" /></a>
                  </div>
                );
              })}
            </Card>
          )}
        </section>

        {/* Règles */}
        <section>
          <Title>Comment je gagne</Title>
          <Card className="divide-y divide-[#141414]/[0.06]">
            <Rule title="Commission sur chaque course">
              <ul className="space-y-1">
                {(Object.keys(PROFILE_LABELS) as ReferralProfile[]).map((p) => (
                  <li key={p} className="flex justify-between gap-3">
                    <span>{PROFILE_LABELS[p]}</span>
                    <span className="tabular-nums text-[#141414]">
                      {String(s.rules.profiles[p].ratePercent).replace(".", ",")} % · {s.rules.profiles[p].windowMonths} mois
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2">
                Pendant cette durée après son inscription. Votre part est prise sur les {s.jalofaPercent} % de Jalofa Moov.
                Chaque filleul garde les règles du jour de son inscription.
              </p>
              <Example rules={s.rules} jalofaPercent={s.jalofaPercent} />
            </Rule>
            <Rule title="Prime d'activation">
              <ul className="space-y-1">
                {(["vendor", "courier", "gp"] as const).map((p) => (
                  <li key={p} className="flex justify-between gap-3">
                    <span>{PROFILE_LABELS[p]}</span>
                    <span className="text-right tabular-nums text-[#141414]">
                      {fcfa(s.rules.profiles[p].activationBonusFcfa)} · {activationCondition(s.rules.profiles[p])}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2">Une seule fois par filleul, quand ses courses sont livrées (code secret saisi).</p>
            </Rule>
            <Rule title="Avis Store">{fcfa(s.rules.reviewBonusFcfa)} par avis d&apos;un ami publié sur Google Play ou l&apos;App Store, après vérification de la preuve.</Rule>
            <Rule title="Palier du mois">{fcfa(s.tier.bonusFcfa)} en plus si {s.tier.threshold} filleuls font leur 1re course dans le mois.</Rule>
            <Rule title="Ce qui ne rapporte rien">Une inscription sans course, une course annulée ou remboursée, une course faite après la fin de la période du filleul.</Rule>
          </Card>
        </section>
      </div>
    </div>
  );
}

function Rule({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 text-[#141414]/40 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-5 pb-4 text-sm leading-relaxed text-[#141414]/65">{children}</div>
    </details>
  );
}

function Example({ rules, jalofaPercent }: { rules: RuleSet; jalofaPercent: number }) {
  const rate = rules.profiles.vendor.ratePercent;
  const ex = commissionFor(10000, rate, jalofaPercent);
  const rows: [string, string, boolean?][] = [
    ["Course payée", fcfa(10000)],
    [`Jalofa Moov (${jalofaPercent} %)`, fcfa(ex.jalofaCommissionFcfa)],
    [`Vous (${String(rate).replace(".", ",")} %)`, fcfa(ex.commercialFcfa), true],
  ];
  return (
    <dl className="mt-3 space-y-1.5 rounded-2xl bg-[#f4f1eb] p-4">
      {rows.map(([k, v, strong]) => (
        <div key={k} className="flex justify-between">
          <dt className={strong ? "font-semibold text-[#141414]" : ""}>{k}</dt>
          <dd className={cn("tabular-nums", strong && "font-semibold text-[#b35300]")}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
