import Link from "next/link";
import {
  AlertTriangle,
  Bike,
  Clock,
  Landmark,
  MapPinned,
  Package,
  Percent,
  Undo2,
  Users,
  Wallet,
} from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { StatCard } from "@/components/admin/stat-card";
import { CourierActions } from "@/components/admin/logistic/actions";
import { DeliveryLine, EmptyState, SectionHeader } from "@/components/admin/logistic/parts";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { formatPrice, formatTimeAgo } from "@/lib/constants";
import { getLogisticOverview } from "@/lib/logistic/data";
import { VEHICLE_LABELS } from "@/lib/logistic/labels";

export default async function LogisticOverviewPage() {
  const o = await getLogisticOverview();

  return (
    <AdminPage
      title="Jalofa Logistic"
      subtitle="Envois, livreurs et argent de l'application de livraison, en un coup d'œil."
    >
      {o.money.toRefund.count > 0 && (
        <Link
          href="/admin/logistic/envois?statut=a_rembourser"
          className="border-destructive/30 bg-destructive/5 text-destructive mb-4 flex items-center gap-3 rounded-xl border p-4 text-sm"
        >
          <Undo2 className="size-4 shrink-0" />
          <span>
            <strong>{o.money.toRefund.count}</strong> envoi
            {o.money.toRefund.count > 1 ? "s" : ""} refusé ou annulé
            {o.money.toRefund.count > 1 ? "s" : ""} pas encore remboursé
            {o.money.toRefund.count > 1 ? "s" : ""} ({formatPrice(o.money.toRefund.amount)}).
          </span>
        </Link>
      )}

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={Landmark}
          label="Encaissé"
          value={formatPrice(o.money.collected)}
          hint={`${o.deliveries.total} envoi${o.deliveries.total > 1 ? "s" : ""} payé${o.deliveries.total > 1 ? "s" : ""}`}
          accent
        />
        <StatCard
          icon={Percent}
          label="Commission Jalofa"
          value={formatPrice(o.money.commission)}
          hint={`3 % sur ${o.deliveries.delivered} envoi${o.deliveries.delivered > 1 ? "s" : ""} livré${o.deliveries.delivered > 1 ? "s" : ""}`}
        />
        <StatCard
          icon={Wallet}
          label="À verser aux livreurs"
          value={formatPrice(o.money.dueToCouriers)}
          hint={`${formatPrice(o.money.held)} bloqués au total`}
        />
        <StatCard
          icon={Package}
          label="Envois en cours"
          value={String(o.deliveries.active)}
          hint={`${o.deliveries.awaitingCourier} en attente du livreur`}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-4">
        <MiniStat icon={Clock} label="Livreurs à valider" value={o.couriers.pending} href="/admin/logistic/livreurs?statut=pending" />
        <MiniStat icon={Bike} label={`Livreurs validés · ${o.couriers.online} en ligne`} value={o.couriers.approved} href="/admin/logistic/livreurs?statut=approved" />
        <MiniStat icon={Users} label="Expéditeurs" value={o.senders} href="/admin/logistic/expediteurs" />
        <MiniStat icon={AlertTriangle} label="Incidents ouverts" value={o.openIncidents} href="/admin/logistic/incidents" />
      </div>

      <div className="mt-6">
        <RevenueChart
          series={o.series}
          title="Encaissements"
          subtitle="Ce que les expéditeurs ont payé, par jour, par semaine ou par mois."
          unit="envoi"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="min-w-0">
          <SectionHeader title="Derniers envois" href="/admin/logistic/envois" />
          {o.recent.length === 0 ? (
            <EmptyState>Aucun envoi pour le moment.</EmptyState>
          ) : (
            <div className="bg-card divide-y rounded-xl border">
              {o.recent.map((d) => (
                <DeliveryLine key={d.id} d={d} />
              ))}
            </div>
          )}
        </section>

        <section className="min-w-0">
          <SectionHeader title="Livreurs à valider" href="/admin/logistic/livreurs?statut=pending" count={o.couriers.pending} />
          {o.pendingCouriers.length === 0 ? (
            <EmptyState>Aucune inscription en attente.</EmptyState>
          ) : (
            <div className="bg-card divide-y rounded-xl border">
              {o.pendingCouriers.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
                  <Link href={`/admin/logistic/livreurs/${c.id}`} className="min-w-0 flex-1 hover:underline">
                    <p className="truncate font-medium">{c.full_name}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      {VEHICLE_LABELS[c.vehicle]} · inscrit{" "}
                      <span suppressHydrationWarning>{formatTimeAgo(c.created_at)}</span>
                    </p>
                  </Link>
                  <CourierActions
                    id={c.id}
                    name={c.full_name}
                    status={c.status}
                    documentsReceived={c.documents_received_at != null}
                    compact
                  />
                </div>
              ))}
            </div>
          )}
          <Link
            href="/admin/logistic/zones"
            className="bg-card hover:border-primary/40 mt-4 flex items-center gap-3 rounded-xl border p-4 text-sm transition-colors"
          >
            <MapPinned className="text-muted-foreground size-4" />
            Gérer les villes et les zones de livraison
          </Link>
        </section>
      </div>
    </AdminPage>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="bg-card hover:border-primary/40 flex items-center gap-3 rounded-xl border p-4 transition-colors"
    >
      <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-lg leading-none font-bold">{value}</p>
        <p className="text-muted-foreground mt-1 truncate text-xs">{label}</p>
      </div>
    </Link>
  );
}
