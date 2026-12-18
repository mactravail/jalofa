"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Check, ChevronRight, ClipboardList, Copy, House, Link2, LogOut, MessageCircle, Smartphone, Users, Wallet } from "lucide-react";
import { signOut } from "@/lib/actions/auth";
import type { Commercial, CommercialReport, DashboardSummary, Earning, PayoutRow, PeriodKey, ReferralRow } from "@/lib/commercial/types";
import { fcfa } from "@/lib/commercial/format";
import { cn } from "@/lib/utils";
import { EarningsView } from "./earnings-view";
import { Overview } from "./overview";
import { PayoutsView } from "./payouts-view";
import { ReferralsView, type StatusFilter } from "./referrals-view";
import { Money, initials } from "./ui";
import type { ReviewsByStore } from "./review-upload";
import { ReportForm } from "./report-form";

export type Tab = "apercu" | "gains" | "filleuls" | "versements";

const TABS: { key: Tab; label: string; icon: typeof House }[] = [
  { key: "apercu", label: "Aperçu", icon: House },
  { key: "gains", label: "Gains", icon: Wallet },
  { key: "filleuls", label: "Filleuls", icon: Users },
  { key: "versements", label: "Versements", icon: Banknote },
];

const PERIODS: { key: PeriodKey; label: string; word: string }[] = [
  { key: "ce-mois", label: "Ce mois", word: "ce mois" },
  { key: "mois-dernier", label: "Mois dernier", word: "le mois dernier" },
  { key: "tout", label: "Tout", word: "depuis le début" },
];

export interface CommercialAppProps {
  commercial: Commercial;
  link: string;
  period: PeriodKey;
  initialTab: Tab;
  isDemo: boolean;
  summary: DashboardSummary;
  earnings: Earning[];
  rows: ReferralRow[];
  payouts: PayoutRow[];
  names: Record<string, string>;
  reviews: Record<string, ReviewsByStore>;
  reviewBonusFcfa: number;
  reports: CommercialReport[];
  /** « AAAA-MM » du jour. */
  nowMonth: string;
}

export function CommercialApp(props: CommercialAppProps) {
  const { commercial, period, summary } = props;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [tab, setTab] = useState<Tab>(props.initialTab);
  const [referralFilter, setReferralFilter] = useState<StatusFilter>("all");
  const demoParam = props.isDemo ? "&demo=1" : "";

  function go(next: Tab, filter?: StatusFilter) {
    setTab(next);
    if (filter) setReferralFilter(filter);
    window.history.replaceState(null, "", `?periode=${period}&vue=${next}${demoParam}`);
    window.scrollTo({ top: 0 });
  }

  function changePeriod(p: PeriodKey) {
    startTransition(() => router.replace(`?periode=${p}&vue=${tab}${demoParam}`, { scroll: false }));
  }

  const word = PERIODS.find((p) => p.key === period)!.word;

  return (
    <div className="min-h-svh bg-[#f4f1eb] pb-28 text-[#141414] lg:pb-12">
      {/* En-tête « portefeuille » */}
      <header className="rounded-b-[32px] bg-[#141414] text-[#f3eee4]">
        <div className={cn("mx-auto max-w-5xl px-4 pt-5 sm:px-5 lg:px-8", tab === "apercu" ? "pb-6 lg:pb-8" : "pb-5")}>
          <div className="flex items-center justify-between">
            <Link href="/moov" className="-m-2 p-2 text-[11px] font-semibold tracking-[0.28em] text-[#f3eee4]/60 hover:text-[#f3eee4]">
              JALOFA <span className="text-[#ff7d00]">MOOV</span>
            </Link>
            <AccountMenu name={commercial.name} />
          </div>

          <div className="mt-4 lg:flex lg:items-end lg:justify-between lg:gap-10">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-[#f3eee4]/60">Bonjour {commercial.name.split(" ")[0]}</p>

              <div role="tablist" aria-label="Période" className="mt-4 grid grid-cols-3 gap-1 rounded-full bg-[#f3eee4]/[0.08] p-1 lg:inline-grid lg:w-auto">
                {PERIODS.map((p) => (
                  <button
                    key={p.key}
                    role="tab"
                    aria-selected={p.key === period}
                    onClick={() => changePeriod(p.key)}
                    className={cn(
                      "h-9 min-w-0 whitespace-nowrap rounded-full px-1 text-[12px] font-medium transition-colors min-[360px]:px-2 min-[360px]:text-[13px] sm:px-4",
                      p.key === period ? "bg-[#f3eee4] text-[#141414]" : "text-[#f3eee4]/70 hover:text-[#f3eee4]",
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {tab !== "apercu" && (
                <h1 className="mt-5 text-2xl font-semibold">{TABS.find((t) => t.key === tab)!.label}</h1>
              )}
              {tab === "apercu" && (<>
              <p className="mt-6 text-sm text-[#f3eee4]/60">Gagné {word}</p>
              <Money value={fcfa(summary.validatedFcfa)} className={cn("mt-1 block text-[clamp(30px,10vw,44px)] font-semibold leading-none tracking-tight transition-opacity", pending && "opacity-40")} />

              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="min-w-0 rounded-2xl bg-[#f3eee4]/[0.06] px-3 py-3 sm:px-4">
                  <p className="flex items-center gap-1.5 text-xs text-[#f3eee4]/60"><span className="size-1.5 rounded-full bg-[#ff7d00]" />En attente</p>
                  <Money value={fcfa(summary.pendingFcfa)} className="mt-1 block text-[clamp(15px,4.6vw,18px)] font-semibold" />
                </div>
                <div className="min-w-0 rounded-2xl bg-[#ff7d00] px-3 py-3 text-[#141414] sm:px-4">
                  <p className="text-xs font-medium text-[#141414]/70">Solde à recevoir</p>
                  <Money value={fcfa(summary.balanceFcfa)} className="mt-1 block text-[clamp(15px,4.6vw,18px)] font-semibold" />
                </div>
              </div>
              </>)}
            </div>

            {tab === "apercu" && <InviteCard code={commercial.code} link={props.link} />}
          </div>
        </div>
      </header>

      {props.isDemo && <p className="mx-auto mt-3 max-w-5xl px-5 text-center text-[11px] text-[#141414]/45 lg:px-8">Données de démonstration</p>}

      {/* Onglets : barre du bas sur téléphone, en haut sur ordinateur */}
      <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-20 border-t border-[#141414]/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:sticky lg:top-0 lg:mt-4 lg:border-0 lg:bg-[#f4f1eb]/95 lg:pb-0">
        <div className="mx-auto grid max-w-5xl grid-cols-4 lg:flex lg:gap-2 lg:px-8 lg:py-3">
          {TABS.map(({ key, label, icon: Icon }) => {
            const on = tab === key;
            return (
              <button
                key={key}
                onClick={() => go(key)}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium lg:h-10 lg:flex-row lg:gap-2 lg:rounded-full lg:px-5 lg:py-0 lg:text-sm",
                  on ? "text-[#141414] lg:bg-[#141414] lg:text-[#f3eee4]" : "text-[#141414]/50 hover:text-[#141414]",
                )}
              >
                <Icon className={cn("size-[22px] lg:size-4", on && "text-[#ff7d00]")} strokeWidth={on ? 2.4 : 1.8} aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      <main className={cn("mx-auto max-w-5xl px-4 pt-5 transition-opacity lg:px-8", pending && "opacity-50")}>
        {tab === "apercu" && !props.reports.some((r) => r.month === props.nowMonth) && (
          <button
            type="button"
            onClick={() => go("versements")}
            className="mb-5 flex w-full items-center gap-3 rounded-3xl bg-white p-4 text-left ring-1 ring-[#141414]/[0.06] transition-shadow hover:shadow-md"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#ff7d00]/12 text-[#b35300]">
              <ClipboardList className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">Envoyer ma déclaration du mois</span>
              <span className="block text-xs text-[#141414]/55">Avis obtenus et clients : Jalofa vérifie avant de vous payer.</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-[#141414]/40" aria-hidden />
          </button>
        )}
        {tab === "apercu" && <Overview summary={summary} rows={props.rows} payouts={props.payouts} periodWord={word} onGo={go} />}
        {tab === "gains" && <EarningsView earnings={props.earnings} names={props.names} summary={summary} periodWord={word} />}
        {tab === "filleuls" && <ReferralsView rows={props.rows} filter={referralFilter} onFilter={setReferralFilter} reviews={props.reviews} isDemo={props.isDemo} reviewBonusFcfa={props.reviewBonusFcfa} />}
        {tab === "versements" && (
          <div className="mx-auto max-w-2xl space-y-8">
            <ReportForm reports={props.reports} nowMonth={props.nowMonth} isDemo={props.isDemo} reviewBonusFcfa={props.reviewBonusFcfa} />
            <PayoutsView payouts={props.payouts} balanceFcfa={summary.balanceFcfa} />
          </div>
        )}
      </main>
    </div>
  );
}

function InviteCard({ code, link }: { code: string; link: string }) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  async function copy(what: "code" | "link") {
    try {
      await navigator.clipboard.writeText(what === "code" ? code : link);
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      /* presse-papiers refusé : le code reste lisible */
    }
  }
  const message = `Rejoins Jalofa Moov pour envoyer tes colis au Sénégal et à l'étranger. Inscris-toi avec mon code ${code} : ${link}`;

  return (
    <div className="mt-5 rounded-3xl bg-[#f3eee4]/[0.06] p-3 ring-1 sm:p-4 ring-[#f3eee4]/10 lg:mt-0 lg:w-[340px] lg:shrink-0">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#f3eee4]/55">Mon code de parrainage</p>
          <p className="mt-0.5 font-mono text-[clamp(18px,6vw,24px)] font-semibold tracking-[0.18em] text-[#ff7d00]">{code}</p>
        </div>
        <button
          type="button"
          onClick={() => copy("code")}
          aria-label="Copier le code"
          className="flex size-11 items-center justify-center rounded-full bg-[#f3eee4]/10 transition-colors hover:bg-[#f3eee4]/20"
        >
          {copied === "code" ? <Check className="size-5 text-[#ff7d00]" /> : <Copy className="size-5" />}
        </button>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#f3eee4] px-3 text-sm font-semibold text-[#141414] transition-opacity hover:opacity-90"
        >
          <MessageCircle className="size-[18px]" aria-hidden />
          <span><span className="hidden min-[380px]:inline">Inviter sur </span>WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={() => copy("link")}
          aria-label="Copier le lien d'inscription"
          className="flex h-12 items-center gap-2 rounded-full px-4 text-sm font-medium ring-1 ring-[#f3eee4]/25 transition-colors hover:bg-[#f3eee4]/10"
        >
          {copied === "link" ? <Check className="size-4 text-[#ff7d00]" /> : <Link2 className="size-4" />}
          <span className="hidden min-[380px]:inline">{copied === "link" ? "Copié" : "Lien"}</span>
        </button>
      </div>
    </div>
  );
}

/** Rond aux initiales : menu avec la page Jalofa Moov et la déconnexion. */
function AccountMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Mon compte"
        className="flex size-9 items-center justify-center rounded-full bg-[#f3eee4]/10 text-xs font-semibold hover:bg-[#f3eee4]/20"
      >
        {initials(name)}
      </button>
      {open && (
        <>
          <button type="button" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 z-40 cursor-default" />
          <div role="menu" className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl bg-[#f3eee4] p-1 text-[#141414] shadow-lg">
            <p className="truncate px-3 pb-1 pt-2 text-xs text-[#141414]/55">{name}</p>
            <Link role="menuitem" href="/moov" className="flex h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium hover:bg-[#141414]/[0.06]">
              <Smartphone className="size-4" aria-hidden /> Jalofa Moov
            </Link>
            <form action={signOut}>
              <button role="menuitem" type="submit" className="flex h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium hover:bg-[#141414]/[0.06]">
                <LogOut className="size-4" aria-hidden /> Se déconnecter
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
