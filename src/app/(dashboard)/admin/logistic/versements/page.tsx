import Link from "next/link";

import { AdminPage } from "@/components/admin/admin-page";
import { PartialRefundButton, PayoutButton } from "@/components/admin/logistic/actions";
import { EmptyState, formatDate, SectionHeader } from "@/components/admin/logistic/parts";
import { formatPrice } from "@/lib/constants";
import { listPartialRefunds, listPayouts, listPayoutsSplit } from "@/lib/logistic/data";
import {
  DELIVERY_STATUS_LABELS,
  formatIban,
  formatMoney,
  formatTotals,
  PAYMENT_METHOD_LABELS,
  PAYOUT_DELAY_DAYS,
  PAYOUT_METHOD_LABELS,
} from "@/lib/logistic/labels";

export default async function LogisticPayoutsPage() {
  const [{ ready, soon }, refunds, history] = await Promise.all([
    listPayoutsSplit(),
    listPartialRefunds(),
    listPayouts(),
  ]);
  const totalDue = formatTotals(ready);
  const totalSoon = formatTotals(soon);
  const totalRefunds = refunds.reduce((s, r) => s + r.price_fcfa, 0);

  return (
    <AdminPage
      title="Versements aux livreurs"
      subtitle={`L'argent reste bloqué chez Jalofa jusqu'à la livraison, puis ${PAYOUT_DELAY_DAYS} jours. Jalofa paie elle-même les livreurs (Wave Business, Orange Money ou virement), jamais Bictorys : payez le livreur, puis appuyez sur « Marquer comme versé » pour le confirmer. Dans son app, l'argent passe alors de « en attente » à « reçu ». Les montants sont déjà diminués de la commission de 6 % ; FCFA et euros sont versés séparément.`}
    >
      <SectionHeader title={`À verser · ${totalDue}`} />
      {ready.length === 0 ? (
        <EmptyState>
          Rien à verser : les livreurs sont payés {PAYOUT_DELAY_DAYS} jours après la livraison.
        </EmptyState>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {ready.map((d) => (
            <div key={`${d.courier.id}:${d.currency}`} className="flex flex-wrap items-center gap-3 p-4">
              <Link href={`/admin/logistic/livreurs/${d.courier.id}`} className="min-w-0 flex-1 hover:underline">
                <p className="truncate font-medium">{d.courier.full_name}</p>
                <p className="text-muted-foreground truncate text-xs">
                  {d.count} envoi{d.count > 1 ? "s" : ""} livré{d.count > 1 ? "s" : ""} · depuis le{" "}
                  {formatDate(d.oldest)} ·{" "}
                  {d.currency === "EUR"
                    ? d.courier.payout_iban
                      ? `virement · ${d.courier.payout_iban_holder ?? ""} · ${formatIban(d.courier.payout_iban)}`
                      : "en euros : IBAN non renseigné"
                    : d.courier.payout_method
                      ? `${PAYOUT_METHOD_LABELS[d.courier.payout_method]} ${d.courier.payout_number ?? ""}`
                      : "moyen de versement non renseigné"}
                </p>
              </Link>
              <span className="text-lg font-bold tracking-tight">{formatMoney(d.amount, d.currency)}</span>
              <PayoutButton
                courierId={d.courier.id}
                name={d.courier.full_name}
                currency={d.currency}
                amount={d.amount}
                count={d.count}
                defaultMethod={d.courier.payout_method}
                number={d.courier.payout_number}
                ibanHolder={d.courier.payout_iban_holder ?? null}
                iban={d.courier.payout_iban ?? null}
              />
            </div>
          ))}
        </div>
      )}

      {soon.length > 0 && (
        <div className="mt-8">
          <SectionHeader title={`Bientôt · ${totalSoon}`} count={soon.length} />
          <p className="text-muted-foreground -mt-1 mb-3 text-sm">
            Livré depuis moins de {PAYOUT_DELAY_DAYS} jours : le versement sera possible ensuite.
          </p>
          <div className="bg-card divide-y rounded-xl border text-sm">
            {soon.map((d) => (
              <div key={`${d.courier.id}:${d.currency}`} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <Link href={`/admin/logistic/livreurs/${d.courier.id}`} className="min-w-0 hover:underline">
                  <p className="font-medium">{d.courier.full_name}</p>
                  <p className="text-muted-foreground text-xs">
                    {d.count} envoi{d.count > 1 ? "s" : ""} · première livraison le {formatDate(d.oldest)}
                  </p>
                </Link>
                <span className="font-semibold">{formatMoney(d.amount, d.currency)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8">
        <SectionHeader
          title={`Remboursements à faire à la main · ${formatPrice(totalRefunds)}`}
          count={refunds.length}
        />
        <p className="text-muted-foreground -mt-1 mb-3 text-sm">
          Envois en 2 étapes : une étape est tombée (livreur local qui refuse, par exemple) alors que
          l&apos;autre continue. Bictorys ne rembourse qu&apos;un paiement entier : rendez cette part au
          client vous-même, puis enregistrez la référence.
        </p>
        {refunds.length === 0 ? (
          <EmptyState>Aucun remboursement partiel en attente.</EmptyState>
        ) : (
          <div className="bg-card divide-y rounded-xl border">
            {refunds.map((r) => (
              <div key={r.delivery_id} className="flex flex-wrap items-center gap-3 p-4">
                <Link href={`/admin/logistic/envois/${r.delivery_id}`} className="min-w-0 flex-1 hover:underline">
                  <p className="truncate font-medium">{r.sender_name}</p>
                  <p className="text-muted-foreground truncate text-xs">
                    {DELIVERY_STATUS_LABELS[r.status]} · payé par {PAYMENT_METHOD_LABELS[r.payment_method]}
                    {r.since ? ` · depuis le ${formatDate(r.since)}` : ""}
                    {r.sender_phone ? ` · ${r.sender_phone}` : ""}
                  </p>
                </Link>
                <span className="text-lg font-bold tracking-tight">{formatPrice(r.price_fcfa)}</span>
                <PartialRefundButton
                  deliveryId={r.delivery_id}
                  name={r.sender_name}
                  phone={r.sender_phone}
                  amount={r.price_fcfa}
                  method={PAYMENT_METHOD_LABELS[r.payment_method]}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8">
        <SectionHeader title="Historique" count={history.length} />
        {history.length === 0 ? (
          <EmptyState>Aucun versement enregistré.</EmptyState>
        ) : (
          <div className="bg-card divide-y rounded-xl border text-sm">
            {history.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="font-medium">{p.courier?.full_name ?? "—"}</p>
                  <p className="text-muted-foreground text-xs">
                    {formatDate(p.created_at)} · {PAYOUT_METHOD_LABELS[p.method]} · réf. {p.reference}
                    {p.note ? ` · ${p.note}` : ""}
                  </p>
                </div>
                <span className="font-semibold">
                  {formatMoney(p.amount_fcfa, p.currency)}
                  {p.fee_fcfa ? (
                    <span className="text-muted-foreground ml-2 text-xs font-normal">+ {formatPrice(p.fee_fcfa)} de frais</span>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminPage>
  );
}
