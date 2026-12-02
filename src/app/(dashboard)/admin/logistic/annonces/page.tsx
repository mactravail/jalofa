import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, formatDateTime } from "@/components/admin/logistic/parts";
import {
  AnnouncementButton,
  AnnouncementQuickActions,
  BroadcastForm,
} from "@/components/admin/logistic/control/announcements";
import { getAudienceCounts, listAnnouncements, listBroadcasts } from "@/lib/logistic/control-data";
import { cn } from "@/lib/utils";

const AUDIENCE: Record<string, string> = {
  all: "Tout le monde",
  clients: "Clients",
  couriers: "Livreurs validés",
  couriers_pending: "Livreurs en attente",
  person: "Une personne",
};
const REGION: Record<string, string> = { senegal: "espace Sénégal", europe: "espace Europe" };

export default async function LogisticAnnouncementsPage() {
  const [announcements, broadcasts, counts] = await Promise.all([
    listAnnouncements(),
    listBroadcasts(),
    getAudienceCounts(),
  ]);
  return (
    <AdminPage
      title="Annonces et notifications"
      subtitle="Prévenez les clients et les livreurs sans republier l'app : un bandeau sur l'accueil, ou une notification sur leur téléphone."
    >
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <span aria-hidden className="h-5 w-1 rounded-full bg-fuchsia-500" />
              Bandeaux sur l&apos;accueil
            </h2>
            <p className="text-muted-foreground text-sm">Ex. « Livraisons ralenties pendant la Tabaski », nouvelle ville, promotion.</p>
          </div>
          <AnnouncementButton />
        </div>
        {announcements.length === 0 ? (
          <EmptyState>Aucun bandeau.</EmptyState>
        ) : (
          <div className="bg-card divide-y rounded-xl border">
            {announcements.map((a) => {
              const state = a.state;
              return (
                <div key={a.id} className="flex flex-wrap items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {a.title_fr}
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-normal",
                          state === "En ligne"
                            ? "bg-emerald-500/15 font-medium text-emerald-700 dark:text-emerald-400"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {state}
                      </span>
                      {a.tone === "important" && (
                        <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-xs font-normal text-orange-600">
                          Important
                        </span>
                      )}
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-sm">{a.body_fr}</p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {AUDIENCE[a.audience]}
                      {a.region ? ` · ${REGION[a.region]}` : ""} · du {formatDateTime(a.starts_at)}
                      {a.ends_at ? ` au ${formatDateTime(a.ends_at)}` : ", sans fin"}
                    </p>
                  </div>
                  <AnnouncementQuickActions a={a} />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden className="h-5 w-1 rounded-full bg-fuchsia-500" />Envoyer une notification</h2>
        <p className="text-muted-foreground mb-3 text-sm">
          Pour un message important à un groupe (ex. « Envoyez vos documents » aux livreurs en attente) ou à une personne.
        </p>
        <BroadcastForm counts={counts} />
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Notifications déjà envoyées</h2>
        {broadcasts.length === 0 ? (
          <EmptyState>Aucune notification envoyée.</EmptyState>
        ) : (
          <div className="bg-card divide-y rounded-xl border">
            {broadcasts.map((b) => (
              <div key={b.id} className="p-4 text-sm">
                <p className="font-medium">{b.title_fr}</p>
                <p className="text-muted-foreground">{b.body_fr}</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {formatDateTime(b.created_at)} · {AUDIENCE[b.audience] ?? b.audience}
                  {b.region ? ` · ${REGION[b.region] ?? b.region}` : ""}
                  {b.phone ? ` · ${b.phone}` : ""} · {b.recipients} destinataire{b.recipients > 1 ? "s" : ""}
                  {b.author ? ` · par ${b.author}` : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminPage>
  );
}
