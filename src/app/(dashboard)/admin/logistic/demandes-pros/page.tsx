import { AdminPage } from "@/components/admin/admin-page";
import { BusinessRequestButton } from "@/components/admin/logistic/business-request-button";
import { EmptyState, FilterTabs, formatDateTime } from "@/components/admin/logistic/parts";
import { Badge } from "@/components/ui/badge";
import { listBusinessRequests, type BusinessRequestRow } from "@/lib/logistic/business-requests";

// Demandes envoyées par le formulaire jalofa.com/moov/entreprises (14/12/2026).
// Chacune part aussi par e-mail (si RESEND_API_KEY est posée dans Vercel).

const KIND: Record<BusinessRequestRow["kind"], string> = {
  company: "Entreprise",
  shop: "Boutique",
  ecommerce: "E-commerce",
  moving: "Déménagement",
  other: "Autre",
};
const VOLUME: Record<NonNullable<BusinessRequestRow["volume"]>, string> = {
  once: "Une seule fois",
  lt10: "< 10 / mois",
  "10to50": "10–50 / mois",
  "50to200": "50–200 / mois",
  gt200: "> 200 / mois",
};
const SERVICE: Record<string, string> = {
  city: "En ville",
  intercity: "Entre villes",
  international: "International",
  moving: "Déménagement",
};

export default async function BusinessRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ filtre?: string }>;
}) {
  const { filtre } = await searchParams;
  const all = await listBusinessRequests();
  const current = filtre === "traitees" ? "traitees" : filtre === "toutes" ? "toutes" : undefined;
  const list = all.filter((r) => (current === "toutes" ? true : current === "traitees" ? r.status === "done" : r.status === "new"));
  const open = all.filter((r) => r.status === "new").length;

  return (
    <AdminPage
      title="Demandes pros"
      subtitle="Messages du formulaire « Beaucoup d'envois ? » de jalofa.com/moov. Répondez par e-mail, puis marquez la demande comme traitée."
    >
      <FilterTabs
        base="/admin/logistic/demandes-pros"
        param="filtre"
        current={current}
        options={[
          { value: undefined, label: "À traiter", count: open },
          { value: "traitees", label: "Traitées", count: all.length - open },
          { value: "toutes", label: "Toutes", count: all.length },
        ]}
      />
      {list.length === 0 ? (
        <EmptyState>Aucune demande.</EmptyState>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id} className="bg-card rounded-xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    {r.company ? `${r.company} · ` : ""}
                    {r.full_name}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {formatDateTime(r.created_at)} · {r.lang.toUpperCase()}
                    {r.city ? ` · ${r.city}` : ""}
                    {r.email_sent ? "" : " · e-mail non envoyé"}
                  </p>
                </div>
                <BusinessRequestButton id={r.id} status={r.status} />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge variant="secondary">{KIND[r.kind]}</Badge>
                {r.volume && <Badge variant="outline">{VOLUME[r.volume]}</Badge>}
                {r.services.map((s) => (
                  <Badge key={s} variant="outline">
                    {SERVICE[s] ?? s}
                  </Badge>
                ))}
              </div>
              <p className="mt-3 text-sm whitespace-pre-wrap">{r.message}</p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <a href={`mailto:${r.email}`} className="text-primary hover:underline">
                  {r.email}
                </a>
                {r.phone && (
                  <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="text-primary hover:underline">
                    {r.phone}
                  </a>
                )}
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
