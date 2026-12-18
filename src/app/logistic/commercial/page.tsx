import type { Metadata, Viewport } from "next";

import { CommercialApp, type Tab } from "@/components/commercial/commercial-app";
import type { ReviewsByStore } from "@/components/commercial/review-upload";
import { loadCommercial, loadReports } from "@/lib/commercial/data";
import {
  computeEarnings,
  earningsForPeriod,
  parsePeriod,
  payoutRows,
  periodRange,
  referralRows,
  ruleAt,
  summarize,
} from "@/lib/commercial/rules";

// Espace commercial Jalofa Moov (pensé d'abord pour le téléphone) : un
// commercial suit ses filleuls (inscrits avec son code) et voit ce qu'il a
// gagné, ce qui attend une validation et ce qui est déjà versé. Les chiffres
// sont recalculés par src/lib/commercial/rules.ts depuis les données brutes de
// src/lib/commercial/data.ts (fictives pour l'instant).

export const metadata: Metadata = {
  title: "Espace commercial — Jalofa Moov",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#141414" };

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://jalofa.com").replace(/\/+$/, "");
const TABS: Tab[] = ["apercu", "gains", "filleuls", "versements"];

type Props = { searchParams: Promise<{ periode?: string | string[]; vue?: string | string[]; demo?: string | string[] }> };

export default async function CommercialDashboardPage({ searchParams }: Props) {
  const params = await searchParams;
  const period = parsePeriod(params.periode);
  const vue = Array.isArray(params.vue) ? params.vue[0] : params.vue;
  const initialTab: Tab = TABS.includes(vue as Tab) ? (vue as Tab) : "apercu";

  const load = await loadCommercial(params.demo === "1");
  if (load.kind === "denied") {
    return (
      <main lang="fr" className="flex min-h-svh items-center justify-center bg-[#f4f1eb] px-6 text-center text-[#141414]">
        <div className="max-w-sm">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-[#141414]/50">
            JALOFA <span className="text-[#ff7d00]">MOOV</span>
          </p>
          <h1 className="mt-4 text-xl font-semibold">Espace commercial</h1>
          <p className="mt-2 text-sm text-[#141414]/65">{load.message}</p>
        </div>
      </main>
    );
  }
  const { source, now, isDemo } = load;
  const reports = await loadReports(isDemo);
  const range = periodRange(period, now);
  const earnings = computeEarnings(source, now);
  const payouts = payoutRows(source, earnings);

  // Dernier avis de chaque filleul, par store (un avis refusé peut être renvoyé).
  const reviews: Record<string, ReviewsByStore> = {};
  for (const rv of [...source.reviews].sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))) {
    (reviews[rv.referralId] ??= {})[rv.store] = { status: rv.status, reason: rv.rejectReason };
  }

  return (
    <div lang="fr" className="surface-light">
      <CommercialApp
        commercial={source.commercial}
        link={`${SITE_URL}/logistic/parrainage?code=${source.commercial.code}`}
        period={period}
        initialTab={initialTab}
        isDemo={isDemo}
        summary={summarize(source, earnings, payouts, range, now)}
        earnings={earningsForPeriod(earnings, range)}
        rows={referralRows(source, earnings, now)}
        payouts={payouts}
        names={Object.fromEntries(source.referrals.map((r) => [r.id, r.name]))}
        reviews={reviews}
        reviewBonusFcfa={ruleAt(source.rules, now.toISOString()).reviewBonusFcfa}
        reports={reports}
        nowMonth={now.toISOString().slice(0, 7)}
      />
    </div>
  );
}
