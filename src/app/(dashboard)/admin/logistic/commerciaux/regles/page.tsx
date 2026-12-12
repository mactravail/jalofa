import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, SectionHeader } from "@/components/admin/logistic/parts";
import { CommercialRulesForm } from "@/components/admin/logistic/commercial-rules-form";
import { getCommercialRules } from "@/lib/commercial/admin-data";
import { COMMERCIAL_KIND_LABELS, PROFILE_LABELS, fcfa, shortDate } from "@/lib/commercial/format";
import { activationCondition } from "@/lib/commercial/rules";
import type { CommercialKind, ReferralProfile, RuleSet } from "@/lib/commercial/types";

const PROFILES: ReferralProfile[] = ["vendor", "courier", "gp", "client"];
const KINDS: CommercialKind[] = ["field", "remote"];
const pct = (n: number) => `${String(n).replace(".", ",")} %`;

const INTRO: Record<CommercialKind, string> = {
  field: "Ils accompagnent chaque inscrit en direct, jusqu'à ses premières courses.",
  remote: "Ils recrutent à distance, avec leur code de parrainage.",
};

function profileLine(r: RuleSet, p: ReferralProfile): string {
  const x = r.profiles[p];
  const prime = x.activationBonusFcfa ? ` · prime ${fcfa(x.activationBonusFcfa)} (${activationCondition(x)})` : "";
  return `${PROFILE_LABELS[p]} ${pct(x.ratePercent)} · ${x.windowMonths} mois${prime}`;
}

function KindRules({ kind, versions, jalofaPercent }: { kind: CommercialKind; versions: RuleSet[]; jalofaPercent: number }) {
  const list = [...versions].reverse(); // la plus récente d'abord
  const current = list[0];
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Commerciaux {COMMERCIAL_KIND_LABELS[kind].toLowerCase()}</h2>
        <p className="text-muted-foreground text-sm">{INTRO[kind]}</p>
      </div>
      {current ? (
        <CommercialRulesForm key={`${kind}-${current.effectiveFrom}`} kind={kind} current={current} jalofaPercent={jalofaPercent} />
      ) : (
        <EmptyState>Règles introuvables : la migration 20261212000001 est-elle appliquée ?</EmptyState>
      )}
      {list.length > 0 && (
        <div>
          <SectionHeader title="Historique" count={list.length} />
          <div className="bg-card divide-y rounded-xl border">
            {list.map((r, i) => (
              <div key={r.effectiveFrom} className="p-4 text-sm">
                <p className="font-medium">
                  {r.effectiveFrom.startsWith("2000") ? "Règles d'origine" : `Depuis le ${shortDate(r.effectiveFrom)}`}
                  {i === 0 && <span className="bg-muted ml-2 rounded-full px-2 py-0.5 text-xs font-normal">en vigueur</span>}
                </p>
                <p className="text-muted-foreground mt-1">{PROFILES.map((p) => profileLine(r, p)).join(" — ")}</p>
                <p className="text-muted-foreground">
                  Avis {fcfa(r.reviewBonusFcfa)} · palier {fcfa(r.tierBonusFcfa)} dès {r.tierThreshold} nouveaux actifs
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default async function CommercialRulesPage() {
  const data = await getCommercialRules();

  return (
    <AdminPage
      title="Règles des commerciaux"
      subtitle="Ce que touche un commercial sur ses filleuls, et pendant combien de temps. Terrain et télétravail ont chacun leurs règles."
    >
      <Link href="/admin/logistic/commerciaux" className="text-muted-foreground hover:text-foreground mb-6 flex items-center gap-1 text-sm">
        <ArrowLeft className="size-4" /> Commerciaux
      </Link>

      <p className="text-muted-foreground mb-8 text-sm">
        Une modification vaut pour les filleuls inscrits <strong>à partir de maintenant</strong>. Chaque filleul garde les
        règles du jour de son inscription : les gains déjà calculés ou versés ne changent jamais. Après la durée, les
        courses du filleul ne sont plus comptées : rien à payer.
      </p>

      {data ? (
        <div className="space-y-12">
          {KINDS.map((k) => (
            <KindRules key={k} kind={k} versions={data.byKind[k] ?? []} jalofaPercent={data.jalofaPercent} />
          ))}
        </div>
      ) : (
        <EmptyState>Règles introuvables.</EmptyState>
      )}
    </AdminPage>
  );
}
