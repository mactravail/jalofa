import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Bike, Landmark, ListChecks, MapPinned, Send, Undo2 } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { OpenIncidentButton, ResolveIncidentButton } from "@/components/admin/logistic/actions";
import { PayoutHoldButton } from "@/components/admin/logistic/payout-actions";
import { DeliveryStatusBadge, PaymentStatusBadge } from "@/components/admin/logistic/badges";
import {
  formatDate,
  formatDateTime,
  Info,
  InfoGrid,
  Panel,
} from "@/components/admin/logistic/parts";
import { formatPrice } from "@/lib/constants";
import { getDelivery, placeLabel, placeShort } from "@/lib/logistic/data";
import {
  DELIVERY_STATUS_LABELS,
  INCIDENT_KIND_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  SENDER_KIND_LABELS,
  VEHICLE_LABELS,
  type DeliveryStatus,
  type PaymentStatus,
} from "@/lib/logistic/labels";
import { isRefundStatus } from "@/lib/logistic/labels";
import { cn } from "@/lib/utils";

export default async function LogisticDeliveryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getDelivery(id);
  if (!data) notFound();
  const { delivery: d, legs, events, incidents } = data;
  const needsRefund = isRefundStatus(d.status) && d.payment_status === "held";
  // Envoi en 2 étapes : la part se rend à la main si l'autre étape continue
  // (même paiement Bictorys) — voir Versements.
  const sharedPaymentAlive =
    !!d.bictorys_transaction_id &&
    legs.some(
      (l) =>
        l.bictorys_transaction_id === d.bictorys_transaction_id &&
        !(isRefundStatus(l.status) && l.payment_status === "held"),
    );

  return (
    <AdminPage
      title={`${placeShort(d.pickup_zone)} → ${placeShort(d.dropoff_zone)}`}
      subtitle={`Envoi du ${formatDateTime(d.created_at)} · n° ${d.id.slice(0, 8)}`}
    >
      <Link
        href="/admin/logistic/envois"
        className="text-muted-foreground hover:text-foreground -mt-2 mb-4 inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-3.5" /> Tous les envois
      </Link>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <DeliveryStatusBadge status={d.status} />
        <PaymentStatusBadge status={d.payment_status} />
        <div className="ml-auto">
          <OpenIncidentButton deliveryId={d.id} />
        </div>
      </div>

      {d.group_id && (
        <div className="bg-card mb-6 rounded-xl border p-4 text-sm">
          <p className="font-medium">
            Envoi en 2 étapes · étape {d.leg} ({d.leg === 1 ? "voyageur" : "livreur local"})
          </p>
          <ul className="mt-2 space-y-1">
            {legs.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/logistic/envois/${l.id}`} className="hover:underline">
                  Étape {l.leg} · {placeShort(l.pickup_zone)} → {placeShort(l.dropoff_zone)} ·{" "}
                  {l.courier?.full_name ?? "—"}
                </Link>
                <DeliveryStatusBadge status={l.status} />
                <span className="text-muted-foreground">{formatPrice(l.price_fcfa)}</span>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-2 text-xs">
            Un seul code de livraison (celui du client), saisi par le livreur local. La remise
            voyageur → livreur local est confirmée par le livreur local.
          </p>
        </div>
      )}

      {needsRefund && sharedPaymentAlive && (
        <div className="border-destructive/30 bg-destructive/5 text-destructive mb-6 flex gap-3 rounded-xl border p-4 text-sm">
          <Undo2 className="mt-0.5 size-4 shrink-0" />
          <p>
            Cette étape est tombée mais l&apos;autre étape du même paiement continue : rendez{" "}
            {formatPrice(d.price_fcfa)} au client à la main, puis enregistrez-le dans{" "}
            <Link href="/admin/logistic/versements" className="underline">
              Versements
            </Link>
            .
          </p>
        </div>
      )}

      {needsRefund && !sharedPaymentAlive && (
        <div className="border-destructive/30 bg-destructive/5 text-destructive mb-6 flex gap-3 rounded-xl border p-4 text-sm">
          <Undo2 className="mt-0.5 size-4 shrink-0" />
          <p>
            Envoi {d.status === "declined" ? "refusé par le livreur" : d.status === "expired" ? "sans réponse du livreur à temps" : d.cancelled_by === "courier" ? `annulé par le livreur (« ${d.cancel_reason ?? "sans motif"} »)` : d.cancelled_by === "system" ? "annulé (l'autre étape est tombée)" : "annulé"} : le client doit être
            remboursé de {formatPrice(d.price_fcfa)}. Le remboursement passe par Bictorys
            (transaction {d.bictorys_transaction_id ?? "inconnue"}) et sera déclenché automatiquement
            une fois le paiement branché.
          </p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Trajet" icon={MapPinned} tone="sky">
          <InfoGrid>
            <Info label="Départ">{placeLabel(d.pickup_zone)}</Info>
            <Info label="Adresse de récupération">{d.pickup_address}</Info>
            <Info label="Arrivée">{placeLabel(d.dropoff_zone)}</Info>
            <Info label="Adresse de livraison">{d.dropoff_address}</Info>
            <Info label="Poids">{Number(d.weight_kg)} kg</Info>
            <Info label="Contenu">{d.item_description}</Info>
            {d.trip_id && <Info label="Type">Voyage (voyageur)</Info>}
          </InfoGrid>
        </Panel>

        <Panel title="Argent" icon={Landmark} tone="emerald">
          <dl className="space-y-2 text-sm">
            <Line label={`Payé par le client (${Number(d.weight_kg)} kg × ${formatPrice(d.price_per_kg)})`} value={formatPrice(d.price_fcfa)} strong />
            <Line label="Commission Jalofa (3 %)" value={`− ${formatPrice(d.commission_fcfa)}`} muted />
            <Line label="Part du livreur" value={formatPrice(d.courier_amount_fcfa)} strong />
          </dl>
          <div className="mt-4 border-t pt-4">
            <InfoGrid>
              <Info label="Moyen">{PAYMENT_METHOD_LABELS[d.payment_method]}</Info>
              <Info label="État">{PAYMENT_STATUS_LABELS[d.payment_status]}</Info>
              <Info label="Payé le">{formatDateTime(d.paid_at)}</Info>
              <Info label="Transaction Bictorys">{d.bictorys_transaction_id ?? d.bictorys_charge_id}</Info>
              {d.released_at && <Info label="Versé au livreur le">{formatDate(d.released_at)}</Info>}
              {d.refunded_at && <Info label="Remboursé le">{formatDate(d.refunded_at)}</Info>}
              {d.refund_reference && <Info label="Réf. du remboursement">{d.refund_reference}</Info>}
              {d.stripe_transfer_id && <Info label="Transfert Stripe au livreur">{d.stripe_transfer_id}</Info>}
              {d.payout_hold && <Info label="Versement bloqué">{d.payout_hold_reason ?? "—"}</Info>}
            </InfoGrid>
            {d.payment_status === "held" && !d.stripe_transfer_id && (
              <div className="mt-3">
                <PayoutHoldButton deliveryId={d.id} courierId={d.courier_id} held={d.payout_hold === true} />
              </div>
            )}
          </div>
        </Panel>

        <Panel title="Expéditeur" icon={Send} tone="blue">
          <InfoGrid>
            <Info label="Nom">
              <Link href="/admin/logistic/expediteurs" className="hover:underline">
                {d.sender?.display_name}
              </Link>
            </Info>
            <Info label="Type">{d.sender ? SENDER_KIND_LABELS[d.sender.kind] : null}</Info>
            <Info label="Téléphone">{d.sender?.phone}</Info>
          </InfoGrid>
          <div className="mt-4 border-t pt-4">
            <InfoGrid>
              <Info label="Destinataire">{d.customer_name}</Info>
              <Info label="Téléphone du destinataire">{d.customer_phone}</Info>
            </InfoGrid>
          </div>
        </Panel>

        <Panel title="Livreur" icon={Bike} tone="orange">
          <InfoGrid>
            <Info label="Nom">
              <Link href={`/admin/logistic/livreurs/${d.courier_id}`} className="hover:underline">
                {d.courier?.full_name}
              </Link>
            </Info>
            <Info label="Transport">{d.courier ? VEHICLE_LABELS[d.courier.vehicle] : null}</Info>
            <Info label="Téléphone">{d.courier?.phone}</Info>
          </InfoGrid>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Journal" icon={ListChecks} tone="violet">
          <ol className="relative space-y-4 border-l pl-5">
            {events.map((e) => (
              <li key={e.id} className="relative">
                <span className="bg-foreground absolute top-1.5 -left-[23.5px] size-2 rounded-full" />
                <p className="text-sm font-medium">
                  {e.kind === "status"
                    ? DELIVERY_STATUS_LABELS[e.to_value as DeliveryStatus]
                    : `Paiement : ${PAYMENT_STATUS_LABELS[e.to_value as PaymentStatus]}`}
                </p>
                <p className="text-muted-foreground text-xs">
                  {formatDateTime(e.created_at)} · {e.actor}
                </p>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title={`Incidents${incidents.length ? ` · ${incidents.length}` : ""}`} icon={AlertTriangle} tone="rose">
          {incidents.length === 0 ? (
            <p className="text-muted-foreground text-sm">Aucun incident signalé.</p>
          ) : (
            <ul className="space-y-3">
              {incidents.map((i) => (
                <li
                  key={i.id}
                  className={cn("rounded-lg border p-3", i.status === "open" && "border-destructive/40")}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {INCIDENT_KIND_LABELS[i.kind]}
                      <span className="text-muted-foreground font-normal">
                        {" "}· {formatDateTime(i.created_at)}
                        {i.reporter?.full_name ? ` · ${i.reporter.full_name}` : ""}
                      </span>
                    </p>
                    {i.status === "open" && <ResolveIncidentButton incidentId={i.id} deliveryId={d.id} />}
                  </div>
                  <p className="mt-1 text-sm whitespace-pre-line">{i.description}</p>
                  {i.resolution && (
                    <p className="text-muted-foreground mt-2 border-t pt-2 text-xs">
                      Réglé le {formatDate(i.resolved_at)} : {i.resolution}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}

function Line({
  label,
  value,
  muted,
  strong,
}: {
  label: string;
  value: string;
  muted?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className={muted ? "text-muted-foreground" : ""}>{label}</dt>
      <dd className={cn(muted && "text-muted-foreground", strong && "font-semibold")}>{value}</dd>
    </div>
  );
}
