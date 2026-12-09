import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, SectionHeader } from "@/components/admin/logistic/parts";
import { CommercialRulesForm } from "@/components/admin/logistic/commercial-rules-form";
import { getCommercialRules } from "@/lib/commercial/admin-data";
import { PROFILE_LABELS, fcfa, shortDate } from "@/lib/commercial/format";
import type { ReferralProfile } from "@/lib/commercial/types";

const PROFILES: ReferralProfile[] = ["vendor", "courier", "gp", "client"];
const pct = (n: number) => `${String(n).replace(".", ",")} %`;

export default async function CommercialRulesPage() {
  const data = await getCommercialRules();
  const versions = [...(data?.versions ?? [])].reverse(); // la plus récente d'abord
  const current = versions[0];

  return (
    <AdminPage
      title="Règles des commerciaux"
      subtitle="Ce que touche un commercial sur ses filleuls, et pendant combien de temps. Après cette durée, les courses du filleul ne sont plus comptées : rien à payer."
    >
      <Link href="/admin/logistic/commerciaux" className="text-muted-foreground hover:text-foreground mb-6 flex items-center gap-1 text-sm">
        <ArrowLeft className="size-4" /> Commerciaux
      </Link>

      <div className="space-y-8">
        <section>
          <SectionHeader title="Règles en vigueur" />
          <p className="text-muted-foreground mb-3 text-sm">
            Une modification vaut pour les filleuls inscrits <strong>à partir de maintenant</strong>. Chaque filleul garde les
            règles du jour de son inscription : les gains déjà calculés ou versés ne changent jamais.
          </p>
          {current && data ? (
            <CommercialRulesForm current={current} jalofaPercent={data.jalofaPercent} />
          ) : (
            <EmptyState>Règles introuvables : la migration 20261209000003 est-elle appliquée ?</EmptyState>
          )}
        </section>

        {versions.length > 0 && (
          <section>
            <SectionHeader title="Historique" count={versions.length} />
            <div className="bg-card divide-y rounded-xl border">
              {versions.map((r, i) => (
                <div key={r.effectiveFrom} className="p-4 text-sm">
                  <p className="font-medium">
                    {r.effectiveFrom.startsWith("2000") ? "Règles d'origine" : `Depuis le ${shortDate(r.effectiveFrom)}`}
                    {i === 0 && <span className="bg-muted ml-2 rounded-full px-2 py-0.5 text-xs font-normal">en vigueur</span>}
                  </p>
                  <p className="text-muted-foreground mt-1">
                    {PROFILES.map((p) => `${PROFILE_LABELS[p]} ${pct(r.profiles[p].ratePercent)} · ${r.profiles[p].windowMonths} mois${r.profiles[p].activationBonusFcfa ? ` · prime ${fcfa(r.profiles[p].activationBonusFcfa)}` : ""}`).join(" — ")}
                  </p>
                  <p className="text-muted-foreground">
                    Avis {fcfa(r.reviewBonusFcfa)} · palier {fcfa(r.tierBonusFcfa)} dès {r.tierThreshold} nouveaux actifs
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AdminPage>
  );
}
