import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ImageOff } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import {
  CourierActions,
  CourierCertifyToggle,
  CourierDocumentsToggle,
  PayoutButton,
} from "@/components/admin/logistic/actions";
import { CertifiedBadge, CourierStatusBadge, OnlineDot } from "@/components/admin/logistic/badges";
import {
  DeliveryLine,
  EmptyState,
  formatDate,
  Info,
  InfoGrid,
  Panel,
} from "@/components/admin/logistic/parts";
import { formatPrice } from "@/lib/constants";
import { getCourier, placeLabel } from "@/lib/logistic/data";
import {
  formatIban,
  formatMoney,
  formatTotals,
  PAYOUT_METHOD_LABELS,
  payoutReady,
  VEHICLE_LABELS,
} from "@/lib/logistic/labels";

export default async function LogisticCourierPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getCourier(id);
  if (!data) notFound();
  const { courier: c, email, pickupZones, dropoffZones, trips, deliveries, payouts, idFront, idBack } = data;

  const due = deliveries.filter((d) => d.status === "delivered" && d.payment_status === "held");
  // FCFA et euros (centimes) additionnés séparément.
  const dueAmount = formatTotals(due.map((d) => ({ amount: d.courier_amount_fcfa, currency: d.currency })));
  const received = formatTotals(payouts.map((p) => ({ amount: p.amount_fcfa, currency: p.currency })));
  // Versable maintenant (livré depuis 3 jours), un formulaire par monnaie.
  const readyByCurrency = (["XOF", "EUR"] as const)
    .map((currency) => {
      const list = due.filter(
        (d) => (d.currency === "EUR" ? "EUR" : "XOF") === currency && payoutReady(d.delivered_at),
      );
      return { currency, amount: list.reduce((s, d) => s + d.courier_amount_fcfa, 0), count: list.length };
    })
    .filter((r) => r.count > 0);

  return (
    <AdminPage title={c.full_name} subtitle={`${VEHICLE_LABELS[c.vehicle]} · ${c.phone}`}>
      <Link
        href="/admin/logistic/livreurs"
        className="text-muted-foreground hover:text-foreground -mt-2 mb-4 inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-3.5" /> Tous les livreurs
      </Link>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <CourierStatusBadge status={c.status} />
        {c.status === "approved" && c.certified_at && <CertifiedBadge />}
        {c.status === "approved" && <OnlineDot online={c.is_available} />}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <CourierCertifyToggle
            id={c.id}
            name={c.full_name}
            certified={c.certified_at != null}
            approved={c.status === "approved"}
          />
          <CourierActions
            id={c.id}
            name={c.full_name}
            status={c.status}
            documentsReceived={c.documents_received_at != null}
          />
        </div>
      </div>
      {c.status_note && (
        <p className="border-destructive/30 bg-destructive/5 text-destructive mb-6 rounded-lg border p-3 text-sm">
          Motif : {c.status_note}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Documents (par e-mail)"
          action={<CourierDocumentsToggle id={c.id} received={c.documents_received_at != null} />}
        >
          <p className="mb-3 text-sm">
            Carte d&apos;identité et formulaire signé :{" "}
            {c.documents_received_at ? (
              <strong>reçus le {formatDate(c.documents_received_at)}</strong>
            ) : (
              <strong className="text-destructive">pas encore reçus</strong>
            )}
          </p>
          <p className="text-muted-foreground mb-3 text-xs">
            Obligatoire pour valider. Anciennes inscriptions : photos envoyées par l&apos;app
            ci-dessous.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <IdPhoto label="Recto" url={idFront} />
            <IdPhoto label="Verso" url={idBack} />
          </div>
          <p className="text-muted-foreground mt-3 text-xs">
            Photos privées, affichées par lien temporaire (10 minutes). Rechargez la page si
            elles ne s&apos;affichent plus.
          </p>
        </Panel>

        <Panel title="Profil">
          <InfoGrid>
            <Info label="Email">{email}</Info>
            <Info label="Téléphone">{c.phone}</Info>
            <Info label="Transport">{VEHICLE_LABELS[c.vehicle]}</Info>
            <Info label="Prix local">{c.price_per_kg ? `${formatPrice(c.price_per_kg)} / kg` : "Non fixé"}</Info>
            <Info label="Versements sur">
              {c.payout_method
                ? `${PAYOUT_METHOD_LABELS[c.payout_method]} · ${c.payout_number ?? "—"}`
                : "Non renseigné"}
            </Info>
            <Info label="Compte bancaire (euros)">
              {c.payout_iban
                ? `${c.payout_iban_holder ?? "—"} · ${formatIban(c.payout_iban)}`
                : "Non renseigné"}
            </Info>
            <Info label="Inscrit le">{formatDate(c.created_at)}</Info>
            <Info label="Validé le">{formatDate(c.approved_at)}</Info>
          </InfoGrid>
        </Panel>

        <Panel title="Zones">
          <ZoneList label="Récupère à" zones={pickupZones.map(placeLabel)} />
          <div className="mt-4">
            <ZoneList label="Livre à" zones={dropoffZones.map(placeLabel)} />
          </div>
        </Panel>

        <Panel
          title="Argent"
          action={
            readyByCurrency.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {readyByCurrency.map((r) => (
                  <PayoutButton
                    key={r.currency}
                    courierId={c.id}
                    name={c.full_name}
                    currency={r.currency}
                    amount={r.amount}
                    count={r.count}
                    defaultMethod={c.payout_method}
                    number={c.payout_number}
                    ibanHolder={c.payout_iban_holder ?? null}
                    iban={c.payout_iban ?? null}
                  />
                ))}
              </div>
            ) : null
          }
        >
          <InfoGrid>
            <Info label="À verser">{dueAmount}</Info>
            <Info label="Déjà versé">{received}</Info>
          </InfoGrid>
          {payouts.length > 0 && (
            <ul className="mt-4 divide-y border-t text-sm">
              {payouts.map((p) => (
                <li key={p.id} className="flex justify-between gap-2 py-2">
                  <span className="text-muted-foreground">
                    {formatDate(p.created_at)} · {PAYOUT_METHOD_LABELS[p.method]} · {p.reference}
                  </span>
                  <span className="font-medium">{formatMoney(p.amount_fcfa, p.currency)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {trips.length > 0 && (
        <Panel title="Voyages publiés" className="mt-4">
          <ul className="divide-y text-sm">
            {trips.map((t) => (
              <li key={t.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span className={t.is_active ? "" : "text-muted-foreground line-through"}>
                  {placeLabel(t.from_zone)} → {placeLabel(t.to_zone)} · {formatDate(t.departure)}
                </span>
                <span className="text-muted-foreground">
                  {Number(t.capacity_kg)} kg · {formatPrice(t.price_per_kg)}/kg
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <h2 className="mt-8 mb-3 text-lg font-semibold">Courses</h2>
      {deliveries.length === 0 ? (
        <EmptyState>Aucune course pour le moment.</EmptyState>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {deliveries.map((d) => (
            <DeliveryLine key={d.id} d={d} />
          ))}
        </div>
      )}
    </AdminPage>
  );
}

function IdPhoto({ label, url }: { label: string; url: string | null }) {
  return (
    <figure>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="block">
          {/* Lien signé temporaire : pas d'optimisation next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={`Carte d'identité · ${label}`} className="bg-muted aspect-[1.6] w-full rounded-lg border object-cover" />
        </a>
      ) : (
        <div className="bg-muted text-muted-foreground flex aspect-[1.6] w-full flex-col items-center justify-center gap-1 rounded-lg border text-xs">
          <ImageOff className="size-5" /> Non fournie
        </div>
      )}
      <figcaption className="text-muted-foreground mt-1 text-xs">{label}</figcaption>
    </figure>
  );
}

function ZoneList({ label, zones }: { label: string; zones: string[] }) {
  return (
    <div>
      <p className="text-muted-foreground mb-2 text-xs">{label}</p>
      {zones.length === 0 ? (
        <p className="text-sm">—</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {zones.map((z) => (
            <li key={z} className="rounded-full border px-2.5 py-0.5 text-xs">
              {z}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
