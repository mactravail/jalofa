import { Check, CheckCheck, Clock, X } from "lucide-react";
import type { EarningStatus, FollowUp, ReferralState } from "@/lib/commercial/types";
import { cn } from "@/lib/utils";

// Statuts explicites : un mot + une icône, jamais la couleur seule.
const base = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold";

export function EarningBadge({ status }: { status: EarningStatus }) {
  if (status === "pending") return <span className={cn(base, "bg-[#ff7d00]/12 text-[#b35300]")}><Clock className="size-3" aria-hidden />En attente</span>;
  if (status === "validated") return <span className={cn(base, "bg-[#141414]/[0.07] text-[#141414]")}><Check className="size-3" aria-hidden />Validé</span>;
  if (status === "paid") return <span className={cn(base, "bg-[#141414] text-[#f3eee4]")}><CheckCheck className="size-3" aria-hidden />Payé</span>;
  return <span className={cn(base, "bg-[#141414]/[0.05] text-[#141414]/45")}><X className="size-3" aria-hidden />Refusé</span>;
}

export function StateBadge({ state }: { state: ReferralState }) {
  if (state === "active") return <span className={cn(base, "bg-[#141414] text-[#f3eee4]")}><Check className="size-3" aria-hidden />Actif</span>;
  if (state === "pending") return <span className={cn(base, "bg-[#ff7d00]/12 text-[#b35300]")}><Clock className="size-3" aria-hidden />En validation</span>;
  return <span className={cn(base, "bg-[#141414]/[0.06] text-[#141414]/65")}>Inscrit</span>;
}

export function followUpText(f: FollowUp): string | null {
  if (f === "week-1") return "Semaine 1 : appelez-le pour sa 1re course";
  if (f === "week-2") return "Semaine 2 : dernière relance conseillée";
  if (f === "relaunch") return "Plus de 2 semaines sans course : à relancer";
  return null;
}
