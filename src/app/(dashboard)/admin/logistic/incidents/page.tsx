import Link from "next/link";

import { AdminPage } from "@/components/admin/admin-page";
import { ResolveIncidentButton } from "@/components/admin/logistic/actions";
import { EmptyState, FilterTabs, formatDate, formatDateTime } from "@/components/admin/logistic/parts";
import { listIncidents, placeShort } from "@/lib/logistic/data";
import { INCIDENT_KIND_LABELS } from "@/lib/logistic/labels";

export default async function LogisticIncidentsPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const current = statut === "resolved" ? "resolved" : undefined;
  const all = await listIncidents();
  const list = all.filter((i) => i.status === (current ?? "open"));

  return (
    <AdminPage
      title="Incidents"
      subtitle="Colis abîmé, retard, personne au rendez-vous… Signalez-les depuis la fiche d'un envoi."
    >
      <FilterTabs
        base="/admin/logistic/incidents"
        param="statut"
        current={current}
        options={[
          { value: undefined, label: "Ouverts", count: all.filter((i) => i.status === "open").length },
          { value: "resolved", label: "Réglés", count: all.filter((i) => i.status === "resolved").length },
        ]}
      />
      {list.length === 0 ? (
        <EmptyState>{current ? "Aucun incident réglé." : "Aucun incident ouvert."}</EmptyState>
      ) : (
        <div className="space-y-3">
          {list.map((i) => (
            <div
              key={i.id}
              className={`bg-card rounded-xl border border-l-4 p-4 ${
                i.status === "open" ? "border-l-rose-500" : "border-l-emerald-500"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium">{INCIDENT_KIND_LABELS[i.kind]}</p>
                  <p className="text-muted-foreground text-xs">
                    {formatDateTime(i.created_at)}
                    {i.reporter?.full_name ? ` · ${i.reporter.full_name}` : ""} ·{" "}
                    <Link href={`/admin/logistic/envois/${i.delivery_id}`} className="underline-offset-2 hover:underline">
                      Envoi {placeShort(i.delivery?.pickup_zone)} → {placeShort(i.delivery?.dropoff_zone)}
                    </Link>
                  </p>
                </div>
                {i.status === "open" && <ResolveIncidentButton incidentId={i.id} deliveryId={i.delivery_id} />}
              </div>
              <p className="mt-2 text-sm whitespace-pre-line">{i.description}</p>
              {i.resolution && (
                <p className="text-muted-foreground mt-2 border-t pt-2 text-xs">
                  Réglé le {formatDate(i.resolved_at)} : {i.resolution}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
