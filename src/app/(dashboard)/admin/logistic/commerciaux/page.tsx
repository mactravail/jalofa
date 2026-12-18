import Link from "next/link";
import { ChevronRight, SlidersHorizontal } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, SectionHeader } from "@/components/admin/logistic/parts";
import { AddCommercialForm, CommercialActiveButton } from "@/components/admin/logistic/commercials";
import { ReviewList } from "@/components/admin/logistic/commercial-reviews";
import { ReportList } from "@/components/admin/logistic/commercial-reports";
import { listCommercials, listReports, listReviewsToCheck } from "@/lib/commercial/admin-data";
import { COMMERCIAL_KIND_LABELS, shortDate } from "@/lib/commercial/format";

// Commerciaux Jalofa Moov (migration 20261209000001 du projet Logistic) :
// payés seulement sur les courses de leurs filleuls, les avis Store vérifiés
// et le palier du mois. Leur espace : /logistic/commercial.

export default async function CommercialsAdminPage() {
  const [commercials, reviews, reports] = await Promise.all([listCommercials(), listReviewsToCheck(), listReports({ toCheckOnly: true })]);

  return (
    <AdminPage
      title="Commerciaux"
      subtitle="Ils parrainent des vendeurs, livreurs, GP et clients avec leur code, et touchent une part des 10 % de Jalofa. Leur espace : jalofa.com/logistic/commercial."
    >
      <Link
        href="/admin/logistic/commerciaux/regles"
        className="bg-card hover:bg-muted/50 mb-8 flex items-center gap-3 rounded-xl border p-4 transition-colors"
      >
        <SlidersHorizontal className="size-5 text-orange-600" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">Règles de rémunération</span>
          <span className="text-muted-foreground block text-sm">Terrain et télétravail : taux, durées, primes, avis et palier.</span>
        </span>
        <ChevronRight className="text-muted-foreground size-4" />
      </Link>

      <div className="space-y-8">
        <section>
          <SectionHeader title="Ajouter un commercial" />
          <p className="text-muted-foreground mb-3 text-sm">
            La personne crée d&apos;abord son compte dans l&apos;app, puis vous saisissez son e-mail et choisissez son type :
            terrain (accompagne chaque inscrit en direct) ou télétravail. Chaque type a ses règles. Son code de parrainage
            devient son code de commercial ; elle se connecte sur jalofa.com avec le même e-mail et mot de passe.
          </p>
          <AddCommercialForm />
        </section>

        <section>
          <SectionHeader title="Déclarations à vérifier" count={reports.length} />
          <p className="text-muted-foreground mb-3 text-sm">
            Avis obtenus et clients déclarés par les commerciaux. Chaque avis que vous retenez rapporte le bonus d&apos;avis
            (moins ceux du mois déjà payés un par un) ; les clients servent de contrôle. Vérifiez avant de verser.
          </p>
          {reports.length === 0 ? <EmptyState>Aucune déclaration à vérifier.</EmptyState> : <ReportList reports={reports} showCommercial />}
        </section>

        <section>
          <SectionHeader title="Avis Store à vérifier" count={reviews.length} />
          {reviews.length === 0 ? <EmptyState>Aucun avis à vérifier.</EmptyState> : <ReviewList reviews={reviews} showCommercial />}
        </section>

        <section>
          <SectionHeader title="Commerciaux" count={commercials.length} />
          {commercials.length === 0 ? (
            <EmptyState>Aucun commercial pour l&apos;instant.</EmptyState>
          ) : (
            <div className="bg-card divide-y rounded-xl border">
              {commercials.map((c) => (
                <div key={c.user_id} className="flex flex-wrap items-center gap-3 p-4">
                  <Link href={`/admin/logistic/commerciaux/${c.user_id}`} className="group min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-medium">
                      {c.display_name}
                      <span className={c.kind === "field" ? "rounded-full bg-orange-500/15 px-2 py-0.5 text-xs text-orange-700 dark:text-orange-300" : "rounded-full border px-2 py-0.5 text-xs text-muted-foreground"}>
                        {COMMERCIAL_KIND_LABELS[c.kind ?? "remote"]}
                      </span>
                      {!c.is_active && <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs">désactivé</span>}
                      <ChevronRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5" />
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {c.email && <>{c.email} · </>}code <span className="font-mono">{c.code ?? "—"}</span> · {c.active_referees} actif{c.active_referees > 1 ? "s" : ""} sur {c.referees} filleul{c.referees > 1 ? "s" : ""}
                      {c.reviews_to_check > 0 && ` · ${c.reviews_to_check} avis à vérifier`}
                      {c.last_payout_at && ` · dernier versement le ${shortDate(c.last_payout_at)}`}
                    </p>
                    {(c.ending_soon > 0 || c.ended > 0) && (
                      <p className="mt-1 flex flex-wrap gap-1.5 text-xs">
                        {c.ending_soon > 0 && (
                          <span className="rounded-full bg-orange-500/15 px-2 py-0.5 font-medium text-orange-700 dark:text-orange-300">
                            {c.ending_soon} fin{c.ending_soon > 1 ? "s" : ""} de gains dans 14 jours
                          </span>
                        )}
                        {c.ended > 0 && (
                          <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5">
                            {c.ended} filleul{c.ended > 1 ? "s" : ""} terminé{c.ended > 1 ? "s" : ""} : plus rien à payer
                          </span>
                        )}
                      </p>
                    )}
                  </Link>
                  <CommercialActiveButton id={c.user_id} name={c.display_name} active={c.is_active} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminPage>
  );
}
