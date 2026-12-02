import Link from "next/link";

import { AdminPage } from "@/components/admin/admin-page";
import { PartialRefundButton, PayoutButton } from "@/components/admin/logistic/actions";
import { PayoutHoldButton, StripeValidateButton } from "@/components/admin/logistic/payout-actions";
import { EmptyState, formatDate, SectionHeader } from "@/components/admin/logistic/parts";
import { formatPrice } from "@/lib/constants";
import { getAppSettings } from "@/lib/logistic/control-data";
import { listPartialRefunds, listPayouts } from "@/lib/logistic/data";
import { listPayoutsSplit } from "@/lib/logistic/payouts";
import {
  DELIVERY_STATUS_LABELS,
  formatIban,
  formatMoney,
  formatTotals,
  PAYMENT_METHOD_LABELS,
  daysLabel,
  PAYOUT_METHOD_LABELS,
} from "@/lib/logistic/labels";

/**
 * Envois d'un groupe avec un incident ouvert : « Marquer comme versé » les
 * verserait avec le reste. Lien vers chaque envoi pour le bloquer d'abord.
 */
function DisputedWarning({ ids }: { ids?: string[] }) {
  if (!ids?.length) return null;
  return (
    <p className="w-full text-xs font-medium text-red-600">
      ⚠ Incident ouvert sur {ids.length > 1 ? `${ids.length} envois` : "1 envoi"} : bloquez-le
      {ids.length > 1 ? "s" : ""} ou résolvez l&apos;incident avant de verser ·{" "}
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && ", "}
          <Link href={`/admin/logistic/envois/${id}`} className="underline">
            envoi {id.slice(0, 8)}
          </Link>
        </span>
      ))}
    </p>
  );
}

export default async function LogisticPayoutsPage() {
  const [{ ready, soon, delayDays, stripeDue, stripeNext, held }, refunds, history, settings] = await Promise.all([
    listPayoutsSplit(),
    listPartialRefunds(),
    listPayouts(),
    getAppSettings(),
  ]);
  const delay = daysLabel(delayDays);
  const commission = settings ? String(settings.commission_percent).replace(".", ",") : "6";
  // Un versement anticipé verse TOUT l'argent bloqué du livreur dans cette
  // monnaie (« à verser » + « bientôt ») : montant et nombre affichés en conséquence.
  const readyOf = (courierId: string, currency: string) =>
    ready.find((r) => r.courier.id === courierId && r.currency === currency);
  const totalDue = formatTotals(ready);
  const totalSoon = formatTotals(soon);
  const totalRefunds = refunds.reduce((s, r) => s + r.price_fcfa, 0);
  const stripeTotal = stripeDue.reduce((s, x) => s + x.amount, 0);
  const stripeCount = stripeDue.reduce((s, x) => s + x.deliveries.length, 0);
  const stripeNextTotal = stripeNext.reduce((s, x) => s + x.amount, 0);

  return (
    <AdminPage
      title="Versements aux livreurs"
      subtitle={`L'argent reste bloqué chez Jalofa jusqu'à la livraison. Euros des livreurs au compte Stripe prêt : versés par Stripe le lundi qui suit la livraison, après votre validation ci-dessous. FCFA : ${delay} après la livraison (délai réglable dans Réglages → Versement des livreurs ; « Verser maintenant » pour verser avant) ; Jalofa paie elle-même (Wave Business, Orange Money ou virement), puis appuie sur « Marquer comme versé ». Un envoi bloqué n'est jamais versé. Les montants sont déjà diminués de la commission de ${commission} %.`}
    >
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionHeader title={`Stripe · lundi · ${formatMoney(stripeTotal, "EUR")}`} count={stripeCount} />
          {stripeCount > 0 && (
            <StripeValidateButton total={stripeTotal} count={stripeCount} couriers={stripeDue.length} />
          )}
        </div>
        <p className="text-muted-foreground -mt-1 mb-3 text-sm">
          Courses en euros livrées avant ce lundi, par des livreurs au compte Stripe prêt. Bloquez ce
          qui pose problème, puis validez : Stripe envoie la part du livreur sur son compte Stripe, puis
          sur sa banque. Les frais Stripe restent sur la part de Jalofa.
        </p>
        {stripeDue.length === 0 ? (
          <EmptyState>Rien à valider : les courses de la semaine passent le lundi suivant.</EmptyState>
        ) : (
          <div className="bg-card divide-y rounded-xl border">
            {stripeDue.map((s) => (
              <div key={s.courier.id} className="p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Link href={`/admin/logistic/livreurs/${s.courier.id}`} className="min-w-0 flex-1 hover:underline">
                    <p className="truncate font-medium">{s.courier.full_name}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      {s.deliveries.length} envoi{s.deliveries.length > 1 ? "s" : ""} · compte Stripe {s.courier.stripe_account_id}
                    </p>
                  </Link>
                  <span className="text-lg font-bold tracking-tight">{formatMoney(s.amount, "EUR")}</span>
                  <StripeValidateButton
                    total={s.amount}
                    count={s.deliveries.length}
                    couriers={1}
                    courierId={s.courier.id}
                    name={s.courier.full_name}
                  />
                </div>
                <div className="mt-2 space-y-1">
                  {s.deliveries.map((d) => (
                    <div key={d.id} className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                      <Link href={`/admin/logistic/envois/${d.id}`} className="hover:underline">
                        Livré le {formatDate(d.delivered_at)}
                      </Link>
                      {d.disputed && <span className="font-medium text-red-600">⚠ incident ouvert</span>}
                      <span className="text-foreground ml-auto font-medium">{formatMoney(d.courier_amount_fcfa, "EUR")}</span>
                      <PayoutHoldButton deliveryId={d.id} courierId={d.courier_id} held={false} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {stripeNext.length > 0 && (
          <p className="text-muted-foreground mt-3 text-sm">
            Lundi prochain : {formatMoney(stripeNextTotal, "EUR")} ·{" "}
            {stripeNext.map((s) => `${s.courier.full_name} (${formatMoney(s.amount, "EUR")})`).join(", ")}.
          </p>
        )}
      </div>

      {held.length > 0 && (
        <div className="mb-8">
          <SectionHeader title="Versements bloqués" count={held.length} />
          <div className="bg-card divide-y rounded-xl border text-sm">
            {held.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center gap-3 p-4">
                <Link href={`/admin/logistic/envois/${d.id}`} className="min-w-0 flex-1 hover:underline">
                  <p className="truncate font-medium">{d.courier?.full_name ?? "—"}</p>
                  <p className="text-muted-foreground truncate text-xs">
                    Livré le {formatDate(d.delivered_at)} · motif : {d.payout_hold_reason ?? "—"}
                  </p>
                </Link>
                <span className="font-semibold">{formatMoney(d.courier_amount_fcfa, d.currency ?? "XOF")}</span>
                <PayoutHoldButton deliveryId={d.id} courierId={d.courier_id} held />
              </div>
            ))}
          </div>
        </div>
      )}

      <SectionHeader title={`À verser à la main · ${totalDue}`} />
      {ready.length === 0 ? (
        <EmptyState>
          Rien à verser à la main : FCFA {delay} après la livraison ; euros sans compte Stripe le
          lundi qui suit la livraison.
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
              <DisputedWarning ids={d.disputed} />
            </div>
          ))}
        </div>
      )}

      {soon.length > 0 && (
        <div className="mt-8">
          <SectionHeader title={`Bientôt · ${totalSoon}`} count={soon.length} />
          <p className="text-muted-foreground -mt-1 mb-3 text-sm">
            Livré depuis moins de {delay} (euros : avant ce lundi) : versé normalement à la fin du
            délai. Pour payer un livreur plus tôt, appuyez sur « Verser maintenant ».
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
                <span className="ml-auto font-semibold">{formatMoney(d.amount, d.currency)}</span>
                {(() => {
                  const r = readyOf(d.courier.id, d.currency);
                  return (
                    <PayoutButton
                      early
                      delayDays={delayDays}
                      courierId={d.courier.id}
                      name={d.courier.full_name}
                      currency={d.currency}
                      amount={d.amount + (r?.amount ?? 0)}
                      count={d.count + (r?.count ?? 0)}
                      defaultMethod={d.courier.payout_method}
                      number={d.courier.payout_number}
                      ibanHolder={d.courier.payout_iban_holder ?? null}
                      iban={d.courier.payout_iban ?? null}
                    />
                  );
                })()}
                <DisputedWarning ids={[...(d.disputed ?? []), ...(readyOf(d.courier.id, d.currency)?.disputed ?? [])]} />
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
