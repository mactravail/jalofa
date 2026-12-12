"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveCommercialRules, type RulesInput } from "@/lib/actions/commercial-admin";
import { COMMERCIAL_KIND_LABELS, PROFILE_LABELS } from "@/lib/commercial/format";
import { activationCoursesOf } from "@/lib/commercial/rules";
import type { CommercialKind, ReferralProfile, RuleSet } from "@/lib/commercial/types";

const PROFILES: ReferralProfile[] = ["vendor", "courier", "gp", "client"];
/** Profils qui ont une prime d'activation (le client gagne par l'avis Store). */
const WITH_BONUS = ["vendor", "courier", "gp"] as const;

function toInput(r: RuleSet): RulesInput {
  const v = {} as RulesInput;
  for (const p of PROFILES) {
    v[`${p}_rate`] = r.profiles[p].ratePercent;
    v[`${p}_months`] = r.profiles[p].windowMonths;
    v[`${p}_bonus`] = r.profiles[p].activationBonusFcfa;
  }
  for (const p of WITH_BONUS) v[`${p}_activation_courses`] = activationCoursesOf(r.profiles[p]);
  v.review_bonus = r.reviewBonusFcfa;
  v.tier_threshold = r.tierThreshold;
  v.tier_bonus = r.tierBonusFcfa;
  return v;
}

export function CommercialRulesForm({ kind, current, jalofaPercent }: { kind: CommercialKind; current: RuleSet; jalofaPercent: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [v, setV] = useState<RulesInput>(() => toInput(current));
  const set = (k: keyof RulesInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV({ ...v, [k]: e.target.value === "" ? NaN : Number(e.target.value.replace(",", ".")) });
  const tooHigh = PROFILES.some((p) => v[`${p}_rate`] > jalofaPercent);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!window.confirm(`Enregistrer ces règles ${COMMERCIAL_KIND_LABELS[kind].toLowerCase()} ? Elles valent pour les filleuls inscrits à partir de maintenant. Les filleuls déjà inscrits gardent leurs règles.`)) return;
    start(async () => {
      const res = await saveCommercialRules(kind, v);
      if (res.ok) {
        toast.success(res.message ?? "Règles enregistrées.");
        router.refresh();
      } else toast.error(res.error);
    });
  }

  const num = "h-9 tabular-nums";
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="bg-card overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-muted-foreground text-left text-xs">
            <tr className="border-b">
              <th className="p-3 font-medium">Profil du filleul</th>
              <th className="p-3 font-medium">Part du commercial (%)</th>
              <th className="p-3 font-medium">Pendant (mois)</th>
              <th className="p-3 font-medium">Prime d&apos;activation (F)</th>
              <th className="p-3 font-medium">Après (courses livrées)</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {PROFILES.map((p) => (
              <tr key={p}>
                <td className="p-3 font-medium">{PROFILE_LABELS[p]}</td>
                <td className="p-3">
                  <Input aria-label={`Part ${PROFILE_LABELS[p]}`} className={num} inputMode="decimal" value={Number.isNaN(v[`${p}_rate`]) ? "" : v[`${p}_rate`]} onChange={set(`${p}_rate`)} />
                </td>
                <td className="p-3">
                  <Input aria-label={`Durée ${PROFILE_LABELS[p]}`} className={num} type="number" min={0} max={24} value={Number.isNaN(v[`${p}_months`]) ? "" : v[`${p}_months`]} onChange={set(`${p}_months`)} />
                </td>
                <td className="p-3">
                  <Input aria-label={`Prime ${PROFILE_LABELS[p]}`} className={num} type="number" min={0} step={50} value={Number.isNaN(v[`${p}_bonus`]) ? "" : v[`${p}_bonus`]} onChange={set(`${p}_bonus`)} />
                </td>
                <td className="p-3">
                  {p === "client" ? (
                    <span className="text-muted-foreground text-xs">avis Store</span>
                  ) : (
                    <Input aria-label={`Courses pour la prime ${PROFILE_LABELS[p]}`} className={num} type="number" min={1} max={20} value={Number.isNaN(v[`${p}_activation_courses`]) ? "" : v[`${p}_activation_courses`]} onChange={set(`${p}_activation_courses`)} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="bg-card grid gap-1.5 rounded-xl border p-3">
          <Label htmlFor={`r-review-${kind}`}>Avis Store vérifié (F)</Label>
          <Input id={`r-review-${kind}`} className={num} type="number" min={0} value={Number.isNaN(v.review_bonus) ? "" : v.review_bonus} onChange={set("review_bonus")} />
        </div>
        <div className="bg-card grid gap-1.5 rounded-xl border p-3">
          <Label htmlFor={`r-threshold-${kind}`}>Palier : nouveaux actifs dans le mois</Label>
          <Input id={`r-threshold-${kind}`} className={num} type="number" min={1} value={Number.isNaN(v.tier_threshold) ? "" : v.tier_threshold} onChange={set("tier_threshold")} />
        </div>
        <div className="bg-card grid gap-1.5 rounded-xl border p-3">
          <Label htmlFor={`r-tier-${kind}`}>Prime du palier (F)</Label>
          <Input id={`r-tier-${kind}`} className={num} type="number" min={0} step={500} value={Number.isNaN(v.tier_bonus) ? "" : v.tier_bonus} onChange={set("tier_bonus")} />
        </div>
      </div>

      {tooHigh && (
        <p className="text-destructive text-sm">La part du commercial ne peut pas dépasser la commission de Jalofa ({jalofaPercent} %).</p>
      )}
      <Button type="submit" disabled={pending || tooHigh || Object.values(v).some((x) => Number.isNaN(x))}>
        {pending && <Loader2 className="animate-spin" />} Enregistrer les règles {COMMERCIAL_KIND_LABELS[kind].toLowerCase()}
      </Button>
    </form>
  );
}
