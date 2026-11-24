import Link from "next/link";

import { AdminPage } from "@/components/admin/admin-page";
import { CourierActions } from "@/components/admin/logistic/actions";
import { CertifiedBadge, CourierStatusBadge, OnlineDot } from "@/components/admin/logistic/badges";
import { EmptyState, FilterTabs } from "@/components/admin/logistic/parts";
import { formatPrice, formatTimeAgo } from "@/lib/constants";
import { listCouriers } from "@/lib/logistic/data";
import { COURIER_STATUS_LABELS, VEHICLE_LABELS, type CourierStatus } from "@/lib/logistic/labels";

export default async function LogisticCouriersPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const status = (Object.keys(COURIER_STATUS_LABELS) as CourierStatus[]).find((s) => s === statut);
  const all = await listCouriers();
  const couriers = status ? all.filter((c) => c.status === status) : all;
  const count = (s: CourierStatus) => all.filter((c) => c.status === s).length;

  return (
    <AdminPage
      title="Livreurs"
      subtitle="Vérifiez la carte d'identité avant de valider. Un livreur non validé ne reçoit aucune demande."
    >
      <FilterTabs
        base="/admin/logistic/livreurs"
        param="statut"
        current={status}
        options={[
          { value: undefined, label: "Tous", count: all.length },
          { value: "pending", label: "À valider", count: count("pending") },
          { value: "approved", label: "Validés", count: count("approved") },
          { value: "suspended", label: "Suspendus", count: count("suspended") },
          { value: "rejected", label: "Refusés", count: count("rejected") },
        ]}
      />
      {couriers.length === 0 ? (
        <EmptyState>Aucun livreur ici.</EmptyState>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {couriers.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
              <Link href={`/admin/logistic/livreurs/${c.id}`} className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate font-medium hover:underline">
                  {c.full_name} <CourierStatusBadge status={c.status} />
                  {c.status === "approved" && c.certified_at && <CertifiedBadge />}
                </p>
                <p className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
                  <span>{VEHICLE_LABELS[c.vehicle]}</span>·<span>{c.phone}</span>·
                  <span>{c.price_per_kg ? `${formatPrice(c.price_per_kg)}/kg` : "Prix non fixé"}</span>·
                  <span suppressHydrationWarning>inscrit {formatTimeAgo(c.created_at)}</span>
                  {c.status === "approved" && <OnlineDot online={c.is_available} />}
                </p>
                {c.status_note && (
                  <p className="text-destructive mt-1 text-xs">Motif : {c.status_note}</p>
                )}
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
    </AdminPage>
  );
}
