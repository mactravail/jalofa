import { AdminPage } from "@/components/admin/admin-page";
import { SenderActions, SenderBadgeSelect } from "@/components/admin/logistic/actions";
import { ClientBadge } from "@/components/admin/logistic/badges";
import { RemovePhotoButton } from "@/components/admin/logistic/control/moderation";
import { EmptyState, SectionHeader } from "@/components/admin/logistic/parts";
import { Badge } from "@/components/ui/badge";
import { formatTimeAgo } from "@/lib/constants";
import { listDeliveries, listSenders, placeLabel } from "@/lib/logistic/data";
import { getProfilePhotoUrls } from "@/lib/logistic/control-data";
import { formatTotals, SENDER_KIND_LABELS, type Currency } from "@/lib/logistic/labels";

type Stats = {
  /** Envois payés (argent bloqué ou versé). */
  paid: number;
  /** Envois livrés : base du classement des meilleurs clients. */
  delivered: number;
  spent: { amount: number; currency: Currency }[];
};

export default async function LogisticSendersPage() {
  const [senders, deliveries] = await Promise.all([listSenders(), listDeliveries({ limit: 2000 })]);
  // Photos de profil (l'admin peut retirer une photo inappropriée).
  const photos = await getProfilePhotoUrls(senders.map((s) => s.id));

  const stats = new Map<string, Stats>();
  for (const d of deliveries) {
    const s = stats.get(d.sender_id) ?? { paid: 0, delivered: 0, spent: [] };
    if (d.status === "delivered") s.delivered += 1;
    if (d.payment_status === "held" || d.payment_status === "released") {
      s.paid += 1;
      // FCFA et euros (centimes) additionnés séparément.
      s.spent.push({ amount: d.price_fcfa, currency: d.currency === "EUR" ? "EUR" : "XOF" });
    }
    stats.set(d.sender_id, s);
  }
  const statsOf = (id: string): Stats => stats.get(id) ?? { paid: 0, delivered: 0, spent: [] };
  const spentFcfa = (st: Stats) =>
    st.spent.filter((x) => x.currency === "XOF").reduce((n, x) => n + x.amount, 0);

  // Meilleurs clients : envois livrés, puis montant payé en FCFA.
  const top = senders
    .filter((s) => statsOf(s.id).delivered > 0)
    .sort((a, b) => {
      const sa = statsOf(a.id);
      const sb = statsOf(b.id);
      return sb.delivered - sa.delivered || spentFcfa(sb) - spentFcfa(sa);
    })
    .slice(0, 10);

  return (
    <AdminPage
      title="Expéditeurs"
      subtitle="Entreprises et particuliers, au Sénégal ou dans la diaspora, qui envoient des colis. Donnez un badge Bronze, Argent ou Or à vos meilleurs clients : il s'affiche dans leur profil et sur leurs demandes, sans changer les prix."
    >
      <SectionHeader title="Meilleurs clients" count={top.length} />
      <p className="text-muted-foreground -mt-1 mb-3 text-sm">
        Classés par envois livrés, puis par montant payé. Choisissez leur badge ici.
      </p>
      {top.length === 0 ? (
        <EmptyState>Aucun envoi livré pour l&apos;instant.</EmptyState>
      ) : (
        <div className="bg-card mb-8 divide-y rounded-xl border">
          {top.map((s, i) => {
            const st = statsOf(s.id);
            return (
              <div key={s.id} className="flex flex-wrap items-center gap-3 p-4">
                <span className="text-muted-foreground w-6 text-right text-sm font-semibold tabular-nums">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate font-medium">
                    {s.display_name}
                    {s.badge && <ClientBadge badge={s.badge} />}
                  </p>
                  <p className="text-muted-foreground mt-0.5 truncate text-xs">
                    {st.delivered} envoi{st.delivered > 1 ? "s" : ""} livré{st.delivered > 1 ? "s" : ""} ·{" "}
                    {formatTotals(st.spent)} payés
                  </p>
                </div>
                <SenderBadgeSelect id={s.id} name={s.display_name} badge={s.badge ?? null} />
              </div>
            );
          })}
        </div>
      )}

      <SectionHeader title="Tous les expéditeurs" count={senders.length} />
      {senders.length === 0 ? (
        <EmptyState>Aucun expéditeur inscrit.</EmptyState>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {senders.map((s) => {
            const st = statsOf(s.id);
            return (
              <div key={s.id} className="flex flex-wrap items-center gap-3 p-4">
                {photos.get(s.id) && (
                  // eslint-disable-next-line @next/next/no-img-element -- photo du stockage Supabase
                  <img src={photos.get(s.id)} alt="" className="size-9 rounded-full object-cover" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate font-medium">
                    {s.display_name}
                    <Badge variant="outline">{SENDER_KIND_LABELS[s.kind]}</Badge>
                    {s.badge && <ClientBadge badge={s.badge} />}
                    {s.is_suspended && <Badge variant="destructive">Suspendu</Badge>}
                  </p>
                  <p className="text-muted-foreground mt-0.5 truncate text-xs">
                    {s.phone} · {s.pickup_zone ? placeLabel(s.pickup_zone) : "Zone non choisie"} ·{" "}
                    <span suppressHydrationWarning>inscrit {formatTimeAgo(s.created_at)}</span>
                  </p>
                  {s.suspension_note && (
                    <p className="text-destructive mt-1 text-xs">Motif : {s.suspension_note}</p>
                  )}
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold">{formatTotals(st.spent)}</p>
                  <p className="text-muted-foreground text-xs">
                    {st.paid} envoi{st.paid > 1 ? "s" : ""} payé{st.paid > 1 ? "s" : ""}
                  </p>
                </div>
                <SenderBadgeSelect id={s.id} name={s.display_name} badge={s.badge ?? null} />
                {photos.has(s.id) && <RemovePhotoButton userId={s.id} />}
                <SenderActions id={s.id} name={s.display_name} suspended={s.is_suspended} />
              </div>
            );
          })}
        </div>
      )}
    </AdminPage>
  );
}
