import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileCheck2, ImageOff, MapPinned, Plane, UserRound, Wallet } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import {
  CourierActions,
  CourierCertifyToggle,
  CourierInternationalGpToggle,
  CourierDocumentsToggle,
  PayoutButton,
} from "@/components/admin/logistic/actions";
import {
  CertifiedBadge,
  CourierStatusBadge,
  InternationalGpBadge,
  OnlineDot,
} from "@/components/admin/logistic/badges";
import {
  DeliveryLine,
  EmptyState,
  formatDate,
  Info,
  InfoGrid,
  Panel,
} from "@/components/admin/logistic/parts";
import { RemovePhotoButton } from "@/components/admin/logistic/control/moderation";
import { formatPrice } from "@/lib/constants";
import { getCourier, getPayoutDelayDays, placeLabel } from "@/lib/logistic/data";
import { getProfilePhotoUrl } from "@/lib/logistic/control-data";
import { openIncidentDeliveryIds } from "@/lib/logistic/payouts";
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
  const [data, delayDays] = await Promise.all([getCourier(id), getPayoutDelayDays()]);
  if (!data) notFound();
  const { courier: c, email, pickupZones, dropoffZones, trips, deliveries, payouts, idFront, idBack, idSelfie } = data;
  const due = deliveries.filter((d) => d.status === "delivered" && d.payment_status === "held");
  const [photo, disputed] = await Promise.all([
    getProfilePhotoUrl(c.id),
    // Envois à verser avec un incident ouvert : « Marquer comme versé » les verserait aussi.
    openIncidentDeliveryIds(due.filter((d) => !d.payout_hold).map((d) => d.id)),
  ]);
  // FCFA et euros (centimes) additionnés séparément.
  const dueAmount = formatTotals(due.map((d) => ({ amount: d.courier_amount_fcfa, currency: d.currency })));
  const received = formatTotals(payouts.map((p) => ({ amount: p.amount_fcfa, currency: p.currency })));
  // Un formulaire par monnaie : versement normal si tout est livré depuis le
  // délai réglé, sinon « Verser maintenant » (anticipé, verse tout l'argent bloqué).
  const sum = (list: typeof due) => list.reduce((s, d) => s + d.courier_amount_fcfa, 0);
  // Les envois bloqués par l'admin ne sont jamais versés (ni d'avance).
  const readyByCurrency = (["XOF", "EUR"] as const).flatMap((currency) => {
    const all = due.filter((d) => !d.payout_hold && (d.currency === "EUR" ? "EUR" : "XOF") === currency);
    const ready = all.filter((d) => payoutReady(d.delivered_at, delayDays, Date.now(), currency));
    return [
      ...(ready.length > 0
        ? [{ currency, early: false, amount: sum(ready), count: ready.length }]
        : []),
      ...(ready.length < all.length
        ? [{ currency, early: true, amount: sum(all), count: all.length }]
        : []),
    ];
  });

  return (
    <AdminPage title={c.full_name} subtitle={`${VEHICLE_LABELS[c.vehicle]} · ${c.phone}`}>
      <Link
        href="/admin/logistic/livreurs"
        className="text-muted-foreground hover:text-foreground -mt-2 mb-4 inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-3.5" /> Tous les livreurs
      </Link>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        {photo && (
          <span className="flex items-center gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- photo du stockage Supabase */}
            <img src={photo} alt="" className="size-10 rounded-full object-cover" />
            <RemovePhotoButton userId={c.id} compact />
          </span>
        )}
        <CourierStatusBadge status={c.status} />
        {c.status === "approved" && c.certified_at && <CertifiedBadge />}
        {c.status === "approved" && c.international_gp && <InternationalGpBadge />}
        {c.status === "approved" && <OnlineDot online={c.is_available} />}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <CourierCertifyToggle
            id={c.id}
            name={c.full_name}
            certified={c.certified_at != null}
            approved={c.status === "approved"}
          />
          <CourierInternationalGpToggle
            id={c.id}
            name={c.full_name}
            on={!!c.international_gp}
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
          title="Documents"
          icon={FileCheck2}
          tone={c.documents_received_at ? "emerald" : "rose"}
          action={<CourierDocumentsToggle id={c.id} received={c.documents_received_at != null} />}
        >
          <p className="mb-3 text-sm">
            Pièce d&apos;identité (et formulaire signé si envoi par e-mail) :{" "}
            {c.documents_received_at ? (
              <strong>reçus le {formatDate(c.documents_received_at)}</strong>
            ) : (
              <strong className="text-destructive">pas encore reçus</strong>
            )}
          </p>
          <p className="text-muted-foreground mb-3 text-xs">
            Obligatoire pour valider. Photos recto verso et selfie avec la pièce ci-dessous,
            envoyées depuis l&apos;app ou jalofa.com (conditions acceptées en ligne) ; anciens
            dossiers : par e-mail. Vérifiez que le visage du selfie est celui de la pièce.
          </p>
          <div className="grid grid-cols-3 gap-3">
            <IdPhoto label="Recto" url={idFront} />
            <IdPhoto label="Verso" url={idBack} />
            <IdPhoto label="Selfie avec la pièce" url={idSelfie} />
          </div>
          <p className="text-muted-foreground mt-3 text-xs">
            Photos privées, affichées par lien temporaire (10 minutes). Rechargez la page si
            elles ne s&apos;affichent plus.
          </p>
        </Panel>

        <Panel title="Profil" icon={UserRound} tone="sky">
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

        <Panel title="Zones" icon={MapPinned} tone="teal">
          <ZoneList label="Récupère à" zones={pickupZones.map(placeLabel)} />
          <div className="mt-4">
            <ZoneList label="Livre à" zones={dropoffZones.map(placeLabel)} />
          </div>
        </Panel>

        <Panel
          title="Argent"
          icon={Wallet}
          tone="emerald"
          action={
            readyByCurrency.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {readyByCurrency.map((r) => (
                  <PayoutButton
                    key={`${r.currency}:${r.early}`}
                    early={r.early}
                    delayDays={delayDays}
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
          {disputed.length > 0 && (
            <p className="mt-3 text-xs font-medium text-red-600">
              ⚠ Incident ouvert sur {disputed.length > 1 ? `${disputed.length} envois` : "1 envoi"} à
              verser : bloquez-le ou résolvez l&apos;incident avant de verser ·{" "}
              {disputed.map((id, i) => (
                <span key={id}>
                  {i > 0 && ", "}
                  <Link href={`/admin/logistic/envois/${id}`} className="underline">
                    envoi {id.slice(0, 8)}
                  </Link>
                </span>
              ))}
            </p>
          )}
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
        <Panel title="Voyages publiés" icon={Plane} tone="blue" className="mt-4">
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
