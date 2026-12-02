import Link from "next/link";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, FilterTabs } from "@/components/admin/logistic/parts";
import { RewardStatusSelect } from "@/components/admin/logistic/control/moderation";
import { formatPrice } from "@/lib/constants";
import { getAppSettings, listReferrers, type ReferralReward } from "@/lib/logistic/control-data";

const KIND: Record<ReferralReward["kind"], string> = {
  credit: "Crédit",
  free_delivery: "Livraison gratuite",
  ambassador: "Ambassadeur + cadeau",
};

export default async function LogisticReferralPage({
  searchParams,
}: {
  searchParams: Promise<{ filtre?: string }>;
}) {
  const { filtre } = await searchParams;
  const [all, settings] = await Promise.all([listReferrers(), getAppSettings()]);
  const current = filtre === "cadeaux" ? "cadeaux" : undefined;
  // Cadeaux Ambassadeur à remettre à la main.
  const gifts = all.filter((r) => r.rewards.some((w) => w.kind === "ambassador" && w.status === "available"));
  const list = current ? gifts : all;

  return (
    <AdminPage
      title="Parrainage"
      subtitle="Qui invite qui, et les récompenses gagnées. Les montants et l'activation se règlent dans Réglages."
    >
      {settings && !settings.referral_enabled && (
        <p className="border-destructive/30 bg-destructive/5 text-destructive mb-4 rounded-xl border p-3 text-sm">
          Le parrainage est désactivé : aucune nouvelle récompense n&apos;est donnée.{" "}
          <Link href="/admin/logistic/reglages" className="underline">
            Le réactiver
          </Link>
        </p>
      )}
      <FilterTabs
        base="/admin/logistic/parrainage"
        param="filtre"
        current={current}
        options={[
          { value: undefined, label: "Tous les parrains", count: all.length },
          { value: "cadeaux", label: "Cadeaux à remettre", count: gifts.length },
        ]}
      />
      {list.length === 0 ? (
        <EmptyState>{current ? "Aucun cadeau à remettre." : "Personne n'a encore invité d'ami."}</EmptyState>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {list.map((r) => (
            <div key={r.user_id} className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">
                  {r.name ?? "Compte sans fiche client"}
                  <span className="text-muted-foreground ml-2 text-xs font-normal">
                    {r.phone ?? ""} {r.code ? `· code ${r.code}` : ""}
                  </span>
                </p>
                <p className="text-sm">
                  <strong>{r.qualified}</strong> ami{r.qualified > 1 ? "s" : ""} validé{r.qualified > 1 ? "s" : ""}
                  <span className="text-muted-foreground"> sur {r.invited} inscrit{r.invited > 1 ? "s" : ""}</span>
                </p>
              </div>
              {r.rewards.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {r.rewards.map((w) => (
                    <li key={w.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="text-muted-foreground w-16 text-xs">{w.tier} ami{w.tier > 1 ? "s" : ""}</span>
                      <span className="min-w-40">
                        {KIND[w.kind]}
                        {w.kind === "credit" ? ` · ${formatPrice(w.amount_fcfa)}` : ""}
                      </span>
                      <RewardStatusSelect id={w.id} status={w.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
