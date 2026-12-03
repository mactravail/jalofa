import { CreditCard, Hourglass, Package, PackageCheck, RotateCcw, Truck } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { DeliveryLine, EmptyState, FilterTabs, Pill, StatTile } from "@/components/admin/logistic/parts";
import type { Tone } from "@/components/admin/tones";
import { listDeliveries, type DeliveryRow } from "@/lib/logistic/data";
import { formatTotals, isRefundStatus } from "@/lib/logistic/labels";

/**
 * Filtres de la liste : par étape, plus « à rembourser » (refusé/annulé, argent encore bloqué).
 * « Tous » ne montre que les envois payés ; les demandes pas encore payées
 * (`requested`, puis `awaiting_payment` une fois acceptées) ont leur onglet.
 * En couleur pour se lire d'un coup d'œil (demande du propriétaire, 03/12/2026).
 */
const UNPAID = ["requested", "awaiting_payment"];
const FILTERS: {
  value: string | undefined;
  label: string;
  match: (d: DeliveryRow) => boolean;
}[] = [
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

/** Les cases chiffrées du haut : une par filtre utile. */
const TILES: {
  value: string | undefined;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: Tone;
  highlight?: boolean;
}[] = [
  { value: undefined, label: "Envois payés", icon: Package, tone: "sky" },
  { value: "en_cours", label: "En cours", icon: Truck, tone: "violet" },
  { value: "pending", label: "En attente du livreur", icon: Hourglass, tone: "amber", highlight: true },
  { value: "delivered", label: "Livrés", icon: PackageCheck, tone: "emerald" },
  { value: "a_rembourser", label: "À rembourser", icon: RotateCcw, tone: "rose", highlight: true },
  { value: "awaiting_payment", label: "Pas encore payés", icon: CreditCard, tone: "orange" },
];

/** Jour d'un envoi, à l'heure de Dakar (UTC), pour grouper la liste. */
const DAY_KEY = new Intl.DateTimeFormat("fr-CA", { timeZone: "Africa/Dakar" });
const DAY_LABEL = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Africa/Dakar",
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** Aujourd'hui et hier (page rendue côté serveur, à chaque visite). */
function todayAndYesterday() {
  const now = Date.now();
  return [DAY_KEY.format(now), DAY_KEY.format(now - 24 * 60 * 60 * 1000)];
}

export default async function LogisticDeliveriesPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const filter = FILTERS.find((f) => f.value === statut) ?? FILTERS[0];
  const all = await listDeliveries({ limit: 1000 });
  const list = all.filter(filter.match);
  const countOf = (value: string | undefined) =>
    all.filter((FILTERS.find((f) => f.value === value) ?? FILTERS[0]).match).length;

  // FCFA et euros (centimes) additionnés séparément.
  const total = formatTotals(list.map((d) => ({ amount: d.price_fcfa, currency: d.currency })));

  // Groupes par jour, du plus récent au plus ancien (la liste arrive déjà triée).
  const [today, yesterday] = todayAndYesterday();
  const days: { key: string; label: string; items: DeliveryRow[] }[] = [];
  for (const d of list) {
    const key = DAY_KEY.format(new Date(d.created_at));
    let day = days.at(-1);
    if (!day || day.key !== key) {
      const label =
        key === today ? "Aujourd'hui" : key === yesterday ? "Hier" : DAY_LABEL.format(new Date(d.created_at));
      day = { key, label, items: [] };
      days.push(day);
    }
    day.items.push(d);
  }

  const base = "/admin/logistic/envois";

  return (
    <AdminPage
      title="Envois"
      subtitle="Chaque envoi, du paiement à la livraison. Ouvrez-en un pour voir son journal et signaler un incident."
    >
      {/* Les chiffres en tête : un clic ouvre la liste filtrée. */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {TILES.map((t) => (
          <StatTile
            key={t.label}
            tone={t.tone}
            icon={t.icon}
            label={t.label}
            value={countOf(t.value)}
            href={t.value ? `${base}?statut=${t.value}` : base}
            highlight={t.highlight}
          />
        ))}
      </div>

      <FilterTabs
        base={base}
        param="statut"
        current={filter.value}
        tone="sky"
        options={FILTERS.map((f) => ({ value: f.value, label: f.label, count: all.filter(f.match).length }))}
      />
      {list.length === 0 ? (
        <EmptyState>Aucun envoi ici.</EmptyState>
      ) : (
        <>
          <p className="mb-4 flex flex-wrap items-center gap-2 text-sm">
            <Pill tone="sky">
              {list.length} envoi{list.length > 1 ? "s" : ""}
            </Pill>
            <Pill tone="emerald">{total}</Pill>
          </p>
          <div className="space-y-6">
            {days.map((day) => (
              <section key={day.key}>
                <h3 className="text-muted-foreground mb-2 flex items-center gap-2 text-xs font-semibold first-letter:uppercase">
                  <span className="first-letter:uppercase">{day.label}</span>
                  <span className="bg-muted rounded-full px-2 py-0.5 tabular-nums">{day.items.length}</span>
                </h3>
                <div className="bg-card divide-y overflow-hidden rounded-2xl border">
                  {day.items.map((d) => (
                    <DeliveryLine key={d.id} d={d} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </AdminPage>
  );
}
