import Link from "next/link";
import {
  AlertTriangle,
  Bike,
  ClipboardList,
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
import { countOpenParcelPosts } from "@/lib/logistic/parcel-posts";
import { getAppSettings } from "@/lib/logistic/control-data";
import { VEHICLE_LABELS } from "@/lib/logistic/labels";
import { TONES, type Tone } from "@/components/admin/tones";
import { cn } from "@/lib/utils";

export default async function LogisticOverviewPage() {
  const [o, settings, openPosts] = await Promise.all([
    getLogisticOverview(),
    getAppSettings(),
    countOpenParcelPosts(),
  ]);
  const commission = settings ? String(settings.commission_percent).replace(".", ",") : "6";
  // Interrupteurs d'urgence encore actifs : à ne pas oublier.
  const alerts = [
    settings?.maintenance && "L'app est en maintenance : personne ne peut l'utiliser.",
    settings?.deliveries_paused && "Les nouveaux envois sont suspendus.",
    settings && !settings.courier_signups_open && "Les inscriptions des livreurs sont fermées.",
  ].filter((a): a is string => typeof a === "string");

  return (
    <AdminPage
      title="Jalofa Logistic"
      subtitle="Envois, livreurs et argent de l'application de livraison, en un coup d'œil."
    >
      {alerts.map((a) => (
        <Link
          key={a}
          href="/admin/logistic/reglages"
          className="mb-4 flex items-center gap-3 rounded-xl border border-orange-500/30 bg-orange-500/5 p-4 text-sm text-orange-700 dark:text-orange-400"
        >
          <AlertTriangle className="size-4 shrink-0" />
          <span>
            {a} <span className="underline">Changer dans Réglages</span>
          </span>
        </Link>
      ))}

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

      {openPosts > 0 && (
        <Link
          href="/admin/logistic/annonces-colis"
          className="bg-card mb-4 flex items-center gap-3 rounded-xl border p-4 text-sm transition-colors hover:border-foreground/20"
        >
          <ClipboardList className="size-4 shrink-0 text-orange-600 dark:text-orange-400" />
          <span>
            <strong>{openPosts}</strong> annonce{openPosts > 1 ? "s" : ""} de colis ouverte{openPosts > 1 ? "s" : ""}.{" "}
            <span className="underline">Voir</span>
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
          tone="emerald"
        />
        <StatCard
          icon={Percent}
          label="Commission Jalofa"
          tone="violet"
          value={formatPrice(o.money.commission)}
          hint={`${commission} % sur ${o.deliveries.delivered} envoi${o.deliveries.delivered > 1 ? "s" : ""} livré${o.deliveries.delivered > 1 ? "s" : ""}`}
        />
        <StatCard
          icon={Wallet}
          label="À verser aux livreurs"
          tone="amber"
          value={formatPrice(o.money.dueToCouriers)}
          hint={`${formatPrice(o.money.held)} bloqués au total`}
        />
        <StatCard
          icon={Package}
          label="Envois en cours"
          tone="blue"
          value={String(o.deliveries.active)}
          hint={`${o.deliveries.awaitingCourier} en attente du livreur`}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-4">
        <MiniStat tone="amber" icon={Clock} label="Livreurs à valider" value={o.couriers.pending} href="/admin/logistic/livreurs?statut=pending" />
        <MiniStat tone="emerald" icon={Bike} label={`Livreurs validés · ${o.couriers.online} en ligne`} value={o.couriers.approved} href="/admin/logistic/livreurs?statut=approved" />
        <MiniStat tone="sky" icon={Users} label="Expéditeurs" value={o.senders} href="/admin/logistic/expediteurs" />
        <MiniStat tone="rose" icon={AlertTriangle} label="Incidents ouverts" value={o.openIncidents} href="/admin/logistic/incidents" />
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
          <SectionHeader tone="amber" title="Livreurs à valider" href="/admin/logistic/livreurs?statut=pending" count={o.couriers.pending} />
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
            className="bg-card mt-4 flex items-center gap-3 rounded-xl border p-4 text-sm transition-colors hover:border-teal-500/40"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400">
              <MapPinned className="size-4" />
            </span>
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
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  href: string;
  tone: Tone;
}) {
  const t = TONES[tone];
  // Un chiffre « à traiter » (à valider, incidents) s'allume quand il n'est pas nul.
  const hot = value > 0 && (tone === "amber" || tone === "rose");
  return (
    <Link
      href={href}
      className={cn(
        "bg-card flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-foreground/20",
        hot && cn(t.border, t.soft),
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          hot ? cn(t.solid, "text-white") : t.tile,
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className={cn("text-lg leading-none font-bold", t.text)}>{value}</p>
        <p className="text-muted-foreground mt-1 truncate text-xs">{label}</p>
      </div>
    </Link>
  );
}
