import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, FilterTabs, formatDateTime } from "@/components/admin/logistic/parts";
import { PickupPointButtons } from "@/components/admin/logistic/pickup-point-buttons";
import { Badge } from "@/components/ui/badge";
import { moovCountry } from "@/lib/logistic/countries";
import { listPickupPointRequests, type PickupPointRow } from "@/lib/logistic/pickup-point-requests";

// Inscriptions envoyées depuis jalofa.com/moov/point-de-recuperation (15/12/2026).

const PLACE: Record<PickupPointRow["place_type"], string> = {
  home: "Maison",
  shop: "Boutique",
  workplace: "Lieu de travail",
  other: "Autre lieu",
};
const CAPACITY: Record<PickupPointRow["capacity"], string> = {
  lt10: "< 10 colis",
  "10to30": "10–30 colis",
  "30to100": "30–100 colis",
  gt100: "> 100 colis",
};
const DAY: Record<PickupPointRow["days"][number], string> = {
  mon: "lun",
  tue: "mar",
  wed: "mer",
  thu: "jeu",
  fri: "ven",
  sat: "sam",
  sun: "dim",
};
const FILTERS = { acceptes: "approved", refuses: "rejected" } as const;

export default async function PickupPointsPage({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  const { filtre } = await searchParams;
  const all = await listPickupPointRequests();
  const current = filtre === "acceptes" || filtre === "refuses" ? filtre : undefined;
  const status = current ? FILTERS[current] : "new";
  const list = all.filter((r) => r.status === status);
  const count = (s: PickupPointRow["status"]) => all.filter((r) => r.status === s).length;

  return (
    <AdminPage
      title="Points de récupération"
      subtitle="Personnes qui proposent leur maison, leur boutique ou leur lieu de travail. Contactez-les et vérifiez la pièce d'identité et le lieu avant d'accepter : aucun message ne part automatiquement."
    >
      <FilterTabs
        base="/admin/logistic/points-de-recuperation"
        param="filtre"
        current={current}
        options={[
          { value: undefined, label: "À vérifier", count: count("new") },
          { value: "acceptes", label: "Acceptés", count: count("approved") },
          { value: "refuses", label: "Refusés", count: count("rejected") },
        ]}
      />
      {list.length === 0 ? (
        <EmptyState>Aucune inscription.</EmptyState>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id} className="bg-card rounded-xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    {r.city}, {moovCountry(r.country_code)?.fr ?? r.country_code} · {r.place_name ?? r.full_name}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {formatDateTime(r.created_at)} · {r.lang.toUpperCase()}
                    {r.email_sent ? "" : " · e-mail non envoyé"}
                  </p>
                </div>
                <PickupPointButtons id={r.id} status={r.status} />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge variant="secondary">{PLACE[r.place_type]}</Badge>
                <Badge variant="outline">{CAPACITY[r.capacity]}</Badge>
                <Badge variant="outline">
                  {r.days.map((d) => DAY[d]).join(" ")} · {r.opens_at.slice(0, 5)}–{r.closes_at.slice(0, 5)}
                </Badge>
              </div>
              <p className="mt-3 text-sm">{r.address}</p>
              {r.message && <p className="text-muted-foreground mt-2 text-sm whitespace-pre-wrap">{r.message}</p>}
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <span>{r.full_name}</span>
                <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="text-primary hover:underline">
                  {r.phone}
                </a>
                <a href={`mailto:${r.email}`} className="text-primary hover:underline">
                  {r.email}
                </a>
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
