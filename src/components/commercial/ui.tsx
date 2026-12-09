import type { ReactNode } from "react";
import { BadgePercent, Star, Trophy, Zap, type LucideIcon } from "lucide-react";
import type { EarningKind } from "@/lib/commercial/types";
import { cn } from "@/lib/utils";

// Trois couleurs : clair (fond, cartes), noir (structure, texte), orange
// (actions et chiffres clés). Orange en texte : #b35300 (lisible sur clair).

export const KIND_META: Record<EarningKind, { label: string; short: string; icon: LucideIcon }> = {
  commission: { label: "Commissions sur courses", short: "Commissions", icon: BadgePercent },
  activation: { label: "Primes d'activation", short: "Primes", icon: Zap },
  review: { label: "Bonus avis Store", short: "Avis Store", icon: Star },
  tier: { label: "Bonus de palier", short: "Paliers", icon: Trophy },
};

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-3xl bg-white shadow-[0_1px_2px_rgba(20,20,20,0.06)] ring-1 ring-[#141414]/[0.06]", className)}>{children}</div>;
}

export function Title({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between px-1">
      <h2 className="text-[15px] font-semibold text-[#141414]">{children}</h2>
      {action}
    </div>
  );
}

export function Money({ value, className }: { value: string; className?: string }) {
  return <span className={cn("whitespace-nowrap tabular-nums", className)}>{value}</span>;
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-9 shrink-0 rounded-full px-4 text-sm font-medium transition-colors",
        active ? "bg-[#141414] text-[#f3eee4]" : "bg-white text-[#141414]/75 ring-1 ring-[#141414]/10 hover:ring-[#141414]/25",
      )}
    >
      {children}
    </button>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-3xl border border-dashed border-[#141414]/15 px-6 py-12 text-center text-sm text-[#141414]/55">{children}</p>;
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}
