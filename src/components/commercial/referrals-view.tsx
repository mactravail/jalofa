"use client";

import { useMemo, useState } from "react";
import { MessageCircle, Phone, Search } from "lucide-react";
import type { BonusState, ReferralProfile, ReferralRow } from "@/lib/commercial/types";
import { PROFILE_LABELS, fcfa, shortDate } from "@/lib/commercial/format";
import { cn } from "@/lib/utils";
import { StateBadge, followUpText } from "./badges";
import { Card, Chip, Empty, Money, initials } from "./ui";
import { ReviewUpload, type ReviewsByStore } from "./review-upload";

export type StatusFilter = "all" | "active" | "inactive" | "follow-up";

const STATUS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "Tous" },
  { key: "active", label: "Actifs" },
  { key: "inactive", label: "Inscrits non actifs" },
  { key: "follow-up", label: "En suivi" },
];
const PROFILES: (ReferralProfile | "all")[] = ["all", "vendor", "courier", "gp", "client"];
const digits = (s: string) => s.replace(/\D/g, "");

export function ReferralsView({ rows, filter, onFilter, reviews, isDemo, reviewBonusFcfa }: {
  rows: ReferralRow[];
  filter: StatusFilter;
  onFilter: (f: StatusFilter) => void;
  reviews: Record<string, ReviewsByStore>;
  isDemo: boolean;
  reviewBonusFcfa: number;
}) {
  const [q, setQ] = useState("");
  const [profile, setProfile] = useState<ReferralProfile | "all">("all");

  const list = useMemo(() => {
    const text = q.trim().toLowerCase();
    const num = digits(q);
    return rows.filter((r) => {
      if (profile !== "all" && r.referral.profile !== profile) return false;
      if (filter === "active" && r.state !== "active") return false;
      if (filter === "inactive" && r.state === "active") return false;
      if (filter === "follow-up" && !r.followUp) return false;
      if (!text) return true;
      return r.referral.name.toLowerCase().includes(text) || (num.length >= 2 && digits(r.referral.phone).includes(num));
    });
  }, [rows, q, profile, filter]);

  const count = (f: StatusFilter) =>
    rows.filter((r) => (f === "all" ? true : f === "active" ? r.state === "active" : f === "inactive" ? r.state !== "active" : !!r.followUp)).length;

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">Rechercher par nom ou téléphone</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#141414]/40" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Nom ou téléphone"
          className="h-12 w-full rounded-full bg-white pl-11 pr-4 text-[15px] outline-none ring-1 ring-[#141414]/10 placeholder:text-[#141414]/40 focus:ring-2 focus:ring-[#141414]"
        />
      </label>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {STATUS.map((s) => (
          <Chip key={s.key} active={filter === s.key} onClick={() => onFilter(s.key)}>
            {s.label} <span className="ml-1 opacity-50">{count(s.key)}</span>
          </Chip>
        ))}
      </div>
      <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {PROFILES.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setProfile(p)}
            aria-pressed={profile === p}
            className={cn(
              "h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors",
              profile === p ? "bg-[#ff7d00]/15 text-[#b35300]" : "text-[#141414]/60 hover:text-[#141414]",
            )}
          >
            {p === "all" ? "Tous les profils" : PROFILE_LABELS[p]}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {list.length === 0 ? (
          <Empty>Aucun filleul ne correspond.</Empty>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 lg:grid-cols-3">
            {list.map((r) => <ReferralCard key={r.referral.id} r={r} reviews={reviews[r.referral.id] ?? {}} isDemo={isDemo} reviewBonusFcfa={reviewBonusFcfa} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function ReferralCard({ r, reviews, isDemo, reviewBonusFcfa }: { r: ReferralRow; reviews: ReviewsByStore; isDemo: boolean; reviewBonusFcfa: number }) {
  const phone = digits(r.referral.phone);
  const tip = followUpText(r.followUp);
  return (
    <Card className="flex flex-col p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#141414]/[0.06] text-sm font-semibold">{initials(r.referral.name)}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{r.referral.name}</p>
          <div className="mt-1 flex min-w-0 items-center gap-2">
            <StateBadge state={r.state} />
            <span className="truncate text-xs text-[#141414]/55">{PROFILE_LABELS[r.referral.profile]} · {r.referral.city}</span>
          </div>
        </div>
      </div>

      {tip && (
        <p className={cn("mt-3 rounded-xl px-3 py-2 text-xs font-medium", r.followUp === "relaunch" ? "bg-[#ff7d00] text-[#141414]" : "bg-[#ff7d00]/10 text-[#b35300]")}>{tip}</p>
      )}

      <dl className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-[#f4f1eb] px-2 py-2.5 text-center">
        <Stat k="Courses" v={String(r.transactionCount)} />
        <Stat k="Commissions" v={fcfa(r.commissionsFcfa)} hint={r.commissionsPendingFcfa > 0 ? `+${fcfa(r.commissionsPendingFcfa)}` : undefined} />
        <Stat k="Prime" v={bonusValue(r.bonus, reviewBonusFcfa)} hint={bonusHint(r.bonus)} />
      </dl>

      <div className="mt-3 flex items-center gap-2">
        <div className="min-w-0 flex-1 text-[11px] leading-snug text-[#141414]/50">
          <p>Inscrit le {shortDate(r.referral.signedUpAt)}</p>
          <p>{r.commissionActive ? "Gains jusqu'au" : "Gains finis le"} {shortDate(r.commissionEndsAt)}</p>
        </div>
        <a href={`tel:+${phone}`} aria-label={`Appeler ${r.referral.name}`} className="flex size-11 items-center justify-center rounded-full ring-1 ring-[#141414]/15 hover:bg-[#141414]/5">
          <Phone className="size-[18px]" aria-hidden />
        </a>
        <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${r.referral.name}`} className="flex size-11 items-center justify-center rounded-full bg-[#141414] text-[#f3eee4] hover:opacity-90">
          <MessageCircle className="size-[18px]" aria-hidden />
        </a>
      </div>

      <ReviewUpload refereeId={r.referral.id} name={r.referral.name} reviews={reviews} isDemo={isDemo} bonusFcfa={reviewBonusFcfa} />
    </Card>
  );
}

function Stat({ k, v, hint }: { k: string; v: string; hint?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] uppercase tracking-wide text-[#141414]/45">{k}</dt>
      <dd className="mt-0.5"><Money value={v} className="text-sm font-semibold" /></dd>
      {hint && <dd className="truncate text-[10px] text-[#b35300]">{hint}</dd>}
    </div>
  );
}

function bonusValue(b: BonusState, reviewBonusFcfa: number): string {
  if (b.kind === "review") return b.status === "verified" ? fcfa(reviewBonusFcfa) : "—";
  return b.kind === "unlocked" ? fcfa(b.amountFcfa) : "—";
}

function bonusHint(b: BonusState): string | undefined {
  if (b.kind === "review") return b.status === "submitted" ? "avis à vérifier" : b.status === "rejected" ? "avis refusé" : b.status ? "avis vérifié" : "pas d'avis";
  const progress = b.kind !== "unlocked" && b.needed > 1 ? ` · ${b.delivered}/${b.needed} livrées` : "";
  if (b.kind === "pending") return `${fcfa(b.amountFcfa)} en attente${progress}`;
  if (b.kind === "locked") return `${fcfa(b.amountFcfa)} à gagner${progress}`;
  return "débloquée";
}
