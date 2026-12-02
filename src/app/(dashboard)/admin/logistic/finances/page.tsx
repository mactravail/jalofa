import Link from "next/link";

import { AdminPage } from "@/components/admin/admin-page";
import { FeeRateRow, PayinFeesButton, SettlementButton } from "@/components/admin/logistic/finance";
import { EmptyState, FilterTabs, formatDate, SectionHeader } from "@/components/admin/logistic/parts";
import { formatPrice } from "@/lib/constants";
import { TONES, type Tone } from "@/components/admin/tones";
import { cn } from "@/lib/utils";
import { getFinanceSummary, listFeeRates, listPayins, listSettlements } from "@/lib/logistic/finance";
import { listPayouts } from "@/lib/logistic/data";
import { PAYMENT_METHOD_LABELS, PAYOUT_METHOD_LABELS } from "@/lib/logistic/labels";

/**
 * Finances Logistic : ce que les clients ont payé (Bictorys, PAYIN), ce que
 * Bictorys a reversé sur le Wave pro, ce que Jalofa a versé aux livreurs, et
 * la marge. Migration 20261123000001_service_fee_and_finance.sql.
 */
const PERIODS = [
  { value: undefined, label: "Ce mois-ci" },
  { value: "30j", label: "30 derniers jours" },
  { value: "annee", label: "Cette année" },
  { value: "tout", label: "Depuis le début" },
] as const;

function periodStart(p: string | undefined): Date | null {
  const now = new Date();
  switch (p) {
    case "30j":
      return new Date(now.getTime() - 30 * 24 * 3600 * 1000);
    case "annee":
      return new Date(now.getFullYear(), 0, 1);
    case "tout":
      return null;
    default:
      return new Date(now.getFullYear(), now.getMonth(), 1);
  }
}

/** Tuile chiffrée : trait coloré en haut ; rouge pour une sortie d'argent, vert plein pour la marge. */
function Stat({
  label,
  value,
  hint,
  strong,
  negative,
  tone = "sky",
}: {
  label: string;
  value: number;
  hint?: string;
  strong?: boolean;
  negative?: boolean;
  tone?: Tone;
}) {
  const t = TONES[negative ? "rose" : strong ? "emerald" : tone];
  return (
    <div
      className={cn(
        "bg-card relative overflow-hidden rounded-xl border p-4",
        strong && "border-emerald-500/40 bg-emerald-500/10",
      )}
    >
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1", t.solid)} />
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className={cn("mt-1 text-xl font-bold tracking-tight", (strong || (negative && value > 0)) && t.text)}>
        {negative && value > 0 ? "− " : ""}
        {formatPrice(value)}
      </p>
      {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
    </div>
  );
}

export default async function LogisticFinancePage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const { periode } = await searchParams;
  const from = periodStart(periode);
  const [s, payins, unsettled, settlements, rates, payouts] = await Promise.all([
    getFinanceSummary(from),
    listPayins({ from, limit: 200 }),
    listPayins({ from: null, unsettledOnly: true, limit: 500 }),
    listSettlements(),
    listFeeRates(),
    listPayouts(),
  ]);
  const periodPayouts = payouts.filter((p) => !from || new Date(p.created_at) >= from);
  const xofUnsettled = unsettled.filter((p) => p.currency === "XOF");

  return (
    <AdminPage
      title="Finances"
      subtitle="Bictorys encaisse les paiements des clients (prix + 2 % de frais de service) et reverse le net sur le Wave professionnel de Jalofa. Jalofa paie ensuite elle-même les livreurs, après la livraison."
    >
      <FilterTabs
        base="/admin/logistic/finances"
        param="periode"
        current={periode}
        options={PERIODS.map((p) => ({ value: p.value, label: p.label }))}
      />

      {/* ------------------------------------------------------ synthèse */}
      <SectionHeader tone="sky" title="1. Paiements des clients (Bictorys)" count={s.payins} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat tone="sky" label="Payé par les clients" value={s.client_paid} hint="prix + 2 % de frais" />
        <Stat label="Frais de service 2 %" value={s.service_fees} hint="hors envois remboursés" />
        <Stat label="Remboursé aux clients" value={s.refunded} negative />
        <Stat label="Prix des livreurs" value={s.courier_prices} hint="hors envois remboursés" />
      </div>

      <div className="mt-8">
        <SectionHeader tone="blue" title="2. Reversements Bictorys → Wave pro" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat
            label="Commissions PAYIN Bictorys"
            value={s.bictorys_fees}
            negative
            hint={s.payins_with_estimated_fees > 0 ? `${s.payins_with_estimated_fees} paiement(s) estimé(s)` : "réelles"}
          />
          <Stat label="Frais opérateur" value={s.operator_fees} negative hint="Wave, Orange Money, carte" />
          <Stat tone="blue" label="Net attendu de Bictorys" value={s.net_expected} />
          <Stat tone="blue" label="Reçu sur le Wave pro" value={s.settled} hint={`reste à recevoir : ${formatPrice(s.unsettled)}`} />
        </div>
      </div>

      <div className="mt-8">
        <SectionHeader tone="amber" title="3. Livreurs (payés par Jalofa)" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat tone="amber" label="Course en cours" value={s.courier_held} hint="pas encore livrée" />
          <Stat tone="amber" label="Dû aux livreurs" value={s.courier_due} hint="livré, pas encore versé" />
          <Stat tone="emerald" label="Versé aux livreurs" value={s.courier_paid} hint="Wave Business / Orange Money" />
          <Stat label="Frais des transferts" value={s.payout_fees} negative />
        </div>
      </div>

      <div className="mt-8">
        <SectionHeader tone="emerald" title="4. Jalofa" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Frais de service 2 %" value={s.service_fees} />
          <Stat tone="violet" label="Commission 6 % sur les livreurs" value={s.commission} />
          <Stat
            label="Frais payés par Jalofa"
            value={s.bictorys_fees + s.operator_fees + s.payout_fees}
            negative
            hint="Bictorys + opérateur + transferts"
          />
          <Stat
            label="Marge"
            value={s.platform_margin}
            strong
            hint={s.courier_held > 0 ? "provisoire : des courses ne sont pas encore livrées" : undefined}
          />
        </div>
      </div>

      {/* ------------------------------------------------ reversements */}
      <div className="mt-10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">
            Reversements reçus
            <span className="text-muted-foreground ml-2 text-sm font-normal">{settlements.length}</span>
          </h2>
          <SettlementButton payins={xofUnsettled} />
        </div>
        <p className="text-muted-foreground -mt-1 mb-3 text-sm">
          {xofUnsettled.length} paiement{xofUnsettled.length > 1 ? "s" : ""} pas encore rattaché
          {xofUnsettled.length > 1 ? "s" : ""} à un reversement ·{" "}
          {formatPrice(xofUnsettled.reduce((t, p) => t + p.net_expected_fcfa, 0))} attendus.
        </p>
        {settlements.length === 0 ? (
          <EmptyState>Aucun reversement enregistré.</EmptyState>
        ) : (
          <div className="bg-card divide-y rounded-xl border text-sm">
            {settlements.map((st) => (
              <div key={st.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="font-medium">
                    {formatDate(st.received_at)} · Wave pro · réf. {st.reference}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {st.payins} paiement{st.payins > 1 ? "s" : ""} · attendu {formatPrice(st.expected_fcfa)}
                    {st.note ? ` · ${st.note}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatPrice(st.amount_fcfa)}</p>
                  <p className={`text-xs ${st.gap_fcfa === 0 ? "text-emerald-600" : "text-destructive"}`}>
                    {st.gap_fcfa === 0
                      ? "conforme"
                      : `écart ${st.gap_fcfa > 0 ? "+" : ""}${st.gap_fcfa.toLocaleString("fr-FR")} FCFA`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ------------------------------------------------ encaissements */}
      <div className="mt-10">
        <SectionHeader title="Historique des paiements clients" count={payins.length} />
        <p className="text-muted-foreground -mt-1 mb-3 text-sm">
          Frais en italique = estimés avec les taux ci-dessous. Crayon : saisir les frais réels du relevé Bictorys.
        </p>
        {payins.length === 0 ? (
          <EmptyState>Aucun paiement sur cette période.</EmptyState>
        ) : (
          <div className="bg-card overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[52rem] text-sm">
              <thead className="text-muted-foreground border-b text-left text-xs">
                <tr>
                  <th className="p-3 font-medium">Date · client</th>
                  <th className="p-3 text-right font-medium">Payé</th>
                  <th className="p-3 text-right font-medium">dont 2 %</th>
                  <th className="p-3 text-right font-medium">Bictorys</th>
                  <th className="p-3 text-right font-medium">Opérateur</th>
                  <th className="p-3 text-right font-medium">Net attendu</th>
                  <th className="p-3 font-medium">État</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {payins.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3">
                      {p.delivery_id ? (
                        <Link href={`/admin/logistic/envois/${p.delivery_id}`} className="font-medium hover:underline">
                          {p.sender_name ?? "Compte supprimé"}
                        </Link>
                      ) : (
                        <span className="font-medium">—</span>
                      )}
                      <p className="text-muted-foreground text-xs">
                        {formatDate(p.paid_at)} · {PAYMENT_METHOD_LABELS[p.payment_method]}
                        {p.currency !== "XOF" ? ` · ${p.currency}` : ""}
                      </p>
                    </td>
                    <td className="p-3 text-right font-medium">{formatPrice(p.amount_paid_fcfa)}</td>
                    <td className="p-3 text-right">{formatPrice(p.service_fee_fcfa)}</td>
                    <td className={`p-3 text-right ${p.fees_estimated ? "text-muted-foreground italic" : ""}`}>
                      {formatPrice(p.bictorys_fee_fcfa)}
                    </td>
                    <td className={`p-3 text-right ${p.fees_estimated ? "text-muted-foreground italic" : ""}`}>
                      {formatPrice(p.operator_fee_fcfa)}
                    </td>
                    <td className="p-3 text-right font-medium">{formatPrice(p.net_expected_fcfa)}</td>
                    <td className="p-3 text-xs">
                      {p.refunded_fcfa > 0 && (
                        <p className="text-destructive">remboursé {formatPrice(p.refunded_fcfa)}</p>
                      )}
                      <p className={p.settlement_id ? "text-emerald-600" : "text-muted-foreground"}>
                        {p.settlement_id ? "reversé" : "en attente de reversement"}
                      </p>
                    </td>
                    <td className="p-3 text-right">
                      <PayinFeesButton
                        payinId={p.id}
                        amount={p.amount_paid_fcfa}
                        bictorysFee={p.bictorys_fee_fcfa}
                        operatorFee={p.operator_fee_fcfa}
                        estimated={p.fees_estimated}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ------------------------------------------------ versements livreurs */}
      <div className="mt-10">
        <SectionHeader title="Paiements aux livreurs" count={periodPayouts.length} href="/admin/logistic/versements" />
        {periodPayouts.length === 0 ? (
          <EmptyState>Aucun versement sur cette période.</EmptyState>
        ) : (
          <div className="bg-card divide-y rounded-xl border text-sm">
            {periodPayouts.slice(0, 20).map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="font-medium">{p.courier?.full_name ?? "—"}</p>
                  <p className="text-muted-foreground text-xs">
                    {formatDate(p.created_at)} · {PAYOUT_METHOD_LABELS[p.method]} · réf. {p.reference}
                  </p>
                </div>
                <span className="font-semibold">
                  {formatPrice(p.amount_fcfa)}
                  {p.fee_fcfa ? (
                    <span className="text-muted-foreground ml-2 text-xs font-normal">+ {formatPrice(p.fee_fcfa)} de frais</span>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ------------------------------------------------ taux */}
      <div className="mt-10">
        <SectionHeader title="Taux de frais (estimation)" />
        <p className="text-muted-foreground -mt-1 mb-3 text-sm">
          Servent seulement à estimer le net de chaque nouveau paiement en attendant le relevé Bictorys.
          Renseignez la grille communiquée par Bictorys. Les paiements déjà reçus gardent leur estimation.
        </p>
        {rates.length === 0 ? (
          <EmptyState>Taux indisponibles (migration 20261123000001 pas encore appliquée ?).</EmptyState>
        ) : (
          <div className="bg-card divide-y rounded-xl border">
            {rates.map((r) => (
              <FeeRateRow
                key={r.payment_method}
                method={r.payment_method}
                bictorysPercent={r.bictorys_percent}
                bictorysFixed={r.bictorys_fixed_fcfa}
                operatorPercent={r.operator_percent}
                operatorFixed={r.operator_fixed_fcfa}
              />
            ))}
          </div>
        )}
      </div>
    </AdminPage>
  );
}
