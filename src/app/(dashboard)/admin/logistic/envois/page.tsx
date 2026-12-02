import { AdminPage } from "@/components/admin/admin-page";
import { DeliveryLine, EmptyState, FilterTabs } from "@/components/admin/logistic/parts";
import { formatPrice } from "@/lib/constants";
import { listDeliveries, type DeliveryRow } from "@/lib/logistic/data";
import { isRefundStatus } from "@/lib/logistic/labels";

/**
 * Filtres de la liste : par étape, plus « à rembourser » (refusé/annulé, argent encore bloqué).
 * « Tous » ne montre que les envois payés ; les demandes pas encore payées
 * (`requested`, puis `awaiting_payment` une fois acceptées) ont leur onglet.
 */
const UNPAID = ["requested", "awaiting_payment"];
const FILTERS: { value: string | undefined; label: string; match: (d: DeliveryRow) => boolean }[] = [
  { value: undefined, label: "Tous", match: (d) => !UNPAID.includes(d.status) },
  { value: "en_cours", label: "En cours", match: (d) => ["pending", "accepted", "picked_up"].includes(d.status) },
  {
    value: "pending",
    label: "En attente du livreur",
    match: (d) => d.status === "pending" || d.status === "requested",
  },
  { value: "delivered", label: "Livrés", match: (d) => d.status === "delivered" },
  {
    value: "a_rembourser",
    label: "À rembourser",
    match: (d) => isRefundStatus(d.status) && d.payment_status === "held",
  },
  { value: "refuses", label: "Refusés / annulés / sans réponse", match: (d) => isRefundStatus(d.status) },
  { value: "awaiting_payment", label: "Pas encore payés", match: (d) => UNPAID.includes(d.status) },
];

export default async function LogisticDeliveriesPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const filter = FILTERS.find((f) => f.value === statut) ?? FILTERS[0];
  const all = await listDeliveries({ limit: 1000 });
  const list = all.filter(filter.match);
  const total = list.reduce((s, d) => s + d.price_fcfa, 0);

  return (
    <AdminPage
      title="Envois"
      subtitle="Chaque envoi, du paiement à la livraison. Ouvrez-en un pour voir son journal et signaler un incident."
    >
      <FilterTabs
        base="/admin/logistic/envois"
        param="statut"
        current={filter.value}
        options={FILTERS.map((f) => ({ value: f.value, label: f.label, count: all.filter(f.match).length }))}
      />
      {list.length === 0 ? (
        <EmptyState>Aucun envoi ici.</EmptyState>
      ) : (
        <>
          <p className="text-muted-foreground mb-2 text-sm">
            {list.length} envoi{list.length > 1 ? "s" : ""} · {formatPrice(total)}
          </p>
          <div className="bg-card divide-y rounded-xl border">
            {list.map((d) => (
              <DeliveryLine key={d.id} d={d} />
            ))}
          </div>
        </>
      )}
    </AdminPage>
  );
}
