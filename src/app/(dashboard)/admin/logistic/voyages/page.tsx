import Link from "next/link";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, FilterTabs, formatDate } from "@/components/admin/logistic/parts";
import { TripActiveButton } from "@/components/admin/logistic/control/moderation";
import { placeLabel } from "@/lib/logistic/data";
import { listTrips } from "@/lib/logistic/control-data";
import { formatMoney } from "@/lib/logistic/labels";

export default async function LogisticTripsPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const { periode } = await searchParams;
  const current = periode === "passes" ? "passes" : undefined;
  const trips = await listTrips(current ? "past" : "upcoming");

  return (
    <AdminPage
      title="Voyages publiés"
      subtitle="Les départs proposés par les livreurs (GP). Retirez un voyage douteux ou faux : il n'est plus montré aux clients."
    >
      <FilterTabs
        base="/admin/logistic/voyages"
        param="periode"
        current={current}
        options={[
          { value: undefined, label: "À venir" },
          { value: "passes", label: "Passés" },
        ]}
      />
      {trips.length === 0 ? (
        <EmptyState>{current ? "Aucun voyage passé." : "Aucun voyage à venir."}</EmptyState>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {trips.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {placeLabel(t.from_zone)} → {placeLabel(t.to_zone)}
                  {!t.is_active && <span className="text-muted-foreground ml-2 text-xs font-normal">(retiré)</span>}
                </p>
                <p className="text-muted-foreground text-xs">
                  Départ le {formatDate(t.departure)} · {Number(t.capacity_kg)} kg libres ·{" "}
                  {formatMoney(t.price_per_kg, t.currency)}/kg ·{" "}
                  {t.courier ? (
                    <Link href={`/admin/logistic/livreurs/${t.courier.id}`} className="hover:underline">
                      {t.courier.full_name} ({t.courier.phone})
                    </Link>
                  ) : (
                    "livreur inconnu"
                  )}
                </p>
              </div>
              <TripActiveButton id={t.id} active={t.is_active} />
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
