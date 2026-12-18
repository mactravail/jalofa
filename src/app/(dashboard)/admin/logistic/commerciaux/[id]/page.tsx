import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, SectionHeader } from "@/components/admin/logistic/parts";
import { CommercialActiveButton, CommercialKindButton, RecordPayoutForm } from "@/components/admin/logistic/commercials";
import { ReviewList } from "@/components/admin/logistic/commercial-reviews";
import { ReportList } from "@/components/admin/logistic/commercial-reports";
import { getCommercialForAdmin, listCommercials, listReports, listReviewsToCheck } from "@/lib/commercial/admin-data";
import { COMMERCIAL_KIND_LABELS, PAYOUT_METHOD_LABELS, PROFILE_LABELS, fcfa, shortDate } from "@/lib/commercial/format";
import { ENDING_SOON_DAYS, computeEarnings, payoutRows, periodRange, referralRows, summarize } from "@/lib/commercial/rules";

const STATE = { active: "Actif", pending: "En validation", registered: "Inscrit, pas actif" } as const;

/** Ordre d'affichage : bientôt fini, en cours, terminé. */
function limitOrder(r: { daysLeft: number }): number {
  if (r.daysLeft <= 0) return 2;
  return r.daysLeft <= ENDING_SOON_DAYS ? 0 : 1;
}

function LimitBadge({ daysLeft, endsAt, after }: { daysLeft: number; endsAt: string; after: number }) {
  if (daysLeft <= 0)
    return (
      <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs">
        Terminé le {shortDate(endsAt)}
        {after > 0 && ` · ${after} course${after > 1 ? "s" : ""} après, non payée${after > 1 ? "s" : ""}`}
      </span>
    );
  if (daysLeft <= ENDING_SOON_DAYS)
    return (
      <span className="rounded-full bg-orange-500/15 px-2.5 py-1 text-xs font-medium text-orange-700 dark:text-orange-300">
        Finit dans {daysLeft} jour{daysLeft > 1 ? "s" : ""} ({shortDate(endsAt)})
      </span>
    );
  return <span className="text-muted-foreground rounded-full border px-2.5 py-1 text-xs">Jusqu&apos;au {shortDate(endsAt)}</span>;
}

export default async function CommercialAdminDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [data, list, reviews, reports] = await Promise.all([
    getCommercialForAdmin(id),
    listCommercials(),
    listReviewsToCheck(id),
    listReports({ commercialId: id }),
  ]);
  const reportsToCheck = reports.filter((r) => r.status === "submitted").length;
  if (!data) notFound();
  const { source, now } = data;
  const row = list.find((c) => c.user_id === id);

  const earnings = computeEarnings(source, now);
  const payouts = payoutRows(source, earnings);
  const all = summarize(source, earnings, payouts, periodRange("tout", now), now);
  const month = summarize(source, earnings, payouts, periodRange("ce-mois", now), now);
  const refs = referralRows(source, earnings, now);
  const validated = earnings
    .filter((e) => e.status === "validated" && e.validatedAt)
    .map((e) => ({ validatedAt: e.validatedAt!, amountFcfa: e.amountFcfa }));

  const stats: [string, string, string?][] = [
    ["Solde à verser", fcfa(all.balanceFcfa), "validé, pas encore versé"],
    ["En attente", fcfa(all.pendingFcfa), "courses en cours, avis à vérifier"],
    ["Déjà versé", fcfa(all.paidFcfa)],
    ["Gagné ce mois", fcfa(month.validatedFcfa)],
    ["Filleuls actifs", `${all.activeCount} / ${all.registeredCount}`],
    ["Palier du mois", `${month.tier.newActives} / ${month.tier.threshold}`, "nouveaux actifs"],
  ];

  return (
    <AdminPage title={source.commercial.name} subtitle={`Commercial ${COMMERCIAL_KIND_LABELS[source.commercial.kind ?? "remote"].toLowerCase()} · code ${source.commercial.code}`}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/logistic/commerciaux" className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm">
          <ArrowLeft className="size-4" /> Tous les commerciaux
        </Link>
        {row && (
          <div className="flex flex-wrap gap-2">
            {source.payouts.length === 0 && (
              <CommercialKindButton id={id} name={row.display_name} active={row.is_active} kind={source.commercial.kind ?? "remote"} />
            )}
            <CommercialActiveButton id={id} name={row.display_name} active={row.is_active} />
          </div>
        )}
      </div>

      <div className="space-y-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map(([label, value, hint]) => (
            <div key={label} className="bg-card rounded-xl border p-4">
              <p className="text-muted-foreground text-xs">{label}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
              {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
            </div>
          ))}
        </div>

        <section>
          <SectionHeader title="Enregistrer un versement" />
          <p className="text-muted-foreground mb-3 text-sm">
            Payez d&apos;abord le commercial (Wave, Orange Money ou virement), puis enregistrez-le ici. Le montant est
            calculé : tous ses gains validés jusqu&apos;à la date choisie.
          </p>
          {reportsToCheck > 0 && (
            <p className="mb-3 rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-2 text-sm text-orange-800 dark:text-orange-200">
              {reportsToCheck} déclaration{reportsToCheck > 1 ? "s" : ""} à vérifier ci-dessous avant de verser.
            </p>
          )}
          {all.balanceFcfa > 0 ? (
            <RecordPayoutForm commercialId={id} today={now.toISOString().slice(0, 10)} validated={validated} />
          ) : (
            <EmptyState>Rien à verser pour l&apos;instant.</EmptyState>
          )}
        </section>

        <section>
          <SectionHeader title="Déclarations (avis obtenus, clients)" count={reports.length} />
          {reports.length === 0 ? <EmptyState>Aucune déclaration envoyée.</EmptyState> : <ReportList reports={reports} />}
        </section>

        <section>
          <SectionHeader title="Avis Store à vérifier" count={reviews.length} />
          {reviews.length === 0 ? <EmptyState>Aucun avis à vérifier.</EmptyState> : <ReviewList reviews={reviews} />}
        </section>

        <section>
          <SectionHeader title="Versements" count={payouts.length} />
          {payouts.length === 0 ? (
            <EmptyState>Aucun versement.</EmptyState>
          ) : (
            <div className="bg-card divide-y rounded-xl border">
              {payouts.map((p) => (
                <div key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 p-4 text-sm">
                  <p>
                    <span className="font-medium">{shortDate(p.paidAt)}</span> · {PAYOUT_METHOD_LABELS[p.method]} · réf.{" "}
                    <span className="font-mono">{p.reference}</span>
                    <span className="text-muted-foreground"> · gains jusqu&apos;au {shortDate(p.settledUntil)}</span>
                  </p>
                  <p className="font-semibold tabular-nums">
                    {fcfa(p.recordedAmountFcfa ?? p.amountFcfa)}
                    {p.recordedAmountFcfa != null && p.recordedAmountFcfa !== p.amountFcfa && (
                      <span className="text-destructive ml-2 text-xs font-normal">recalculé : {fcfa(p.amountFcfa)}</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="Filleuls et fin des gains" count={refs.length} />
          <p className="text-muted-foreground mb-3 text-sm">
            Chaque filleul rapporte pendant une durée fixée le jour de son inscription. Après, ses courses ne sont plus
            comptées : elles ne sont jamais dans le montant à verser.
          </p>
          {refs.length === 0 ? (
            <EmptyState>Personne ne s&apos;est encore inscrit avec son code.</EmptyState>
          ) : (
            <div className="bg-card divide-y rounded-xl border">
              {[...refs]
                .sort((x, y) => limitOrder(x) - limitOrder(y) || x.daysLeft - y.daysLeft)
                .map((r) => (
                  <div key={r.referral.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 p-3 text-sm">
                    <div className="min-w-0">
                      <p>
                        <span className="font-medium">{r.referral.name}</span>
                        <span className="text-muted-foreground">
                          {" "}· {PROFILE_LABELS[r.referral.profile]} · {r.referral.phone}
                        </span>
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Inscrit le {shortDate(r.referral.signedUpAt)} · {String(r.rule.ratePercent).replace(".", ",")} % pendant{" "}
                        {r.rule.windowMonths} mois · {STATE[r.state]} · {r.transactionCount} course{r.transactionCount > 1 ? "s" : ""} ·{" "}
                        <span className="text-foreground tabular-nums">{fcfa(r.commissionsFcfa)}</span> de commissions
                      </p>
                    </div>
                    <LimitBadge daysLeft={r.daysLeft} endsAt={r.commissionEndsAt} after={r.coursesAfterWindow} />
                  </div>
                ))}
            </div>
          )}
        </section>
      </div>
    </AdminPage>
  );
}
