import Link from "next/link";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, FilterTabs, formatDate, formatDateTime, Info, InfoGrid, Pill } from "@/components/admin/logistic/parts";
import type { Tone } from "@/components/admin/tones";
import { placeLabel } from "@/lib/logistic/data";
import { DELIVERY_STATUS_LABELS, formatMoney, VEHICLE_LABELS } from "@/lib/logistic/labels";
import { listParcelPosts, type PackageSize, type ParcelPostRow, type PostStatus } from "@/lib/logistic/parcel-posts";

// Annonces publiées par les clients dans l'app (« Demander une livraison »).

const STATUS: Record<PostStatus, { label: string; tone: Tone }> = {
  open: { label: "Ouverte", tone: "emerald" },
  booked: { label: "Livreur choisi", tone: "sky" },
  closed: { label: "Retirée par le client", tone: "rose" },
  expired: { label: "Date passée", tone: "amber" },
};

const SIZE: Record<Exclude<PackageSize, "exact">, string> = {
  small: "Petit",
  medium: "Moyen",
  large: "Grand",
  xlarge: "Très grand",
  bulky: "Encombrant",
  very_bulky: "Très encombrant",
};

const BID_STATUS: Record<ParcelPostRow["bids"][number]["status"], string | null> = {
  active: null,
  chosen: "Choisie",
  withdrawn: "Retirée",
  lost: "Non retenue",
};

const CATEGORY: Record<string, string> = {
  furniture: "Meuble",
  box: "Carton",
  appliance: "Électroménager",
  bike: "Vélo",
};

const kg = (n: number) => `${Number(n).toLocaleString("fr-FR")} kg`;

function weightLabel(p: ParcelPostRow): string {
  if (p.weight_min_kg == null && p.weight_max_kg == null) return kg(p.weight_kg);
  if (p.weight_max_kg == null) return `Plus de ${kg(p.weight_min_kg ?? 0)}`;
  if (!Number(p.weight_min_kg)) return `Moins de ${kg(p.weight_max_kg)}`;
  return `${Number(p.weight_min_kg)} à ${kg(p.weight_max_kg)}`;
}

function sizeLabel(k: ParcelPostRow["packages"][number]): string {
  return k.size === "exact" ? `${(k.dims_cm ?? []).join(" × ")} cm` : SIZE[k.size];
}

function priceLabel(p: ParcelPostRow): string {
  if (p.proposed_price == null) return "Les livreurs proposent";
  return `${formatMoney(p.proposed_price, p.proposed_currency)} ${p.price_fixed ? "(fixé par le client)" : "(proposé par le client)"}`;
}

const TABS = { choisies: ["booked"], terminees: ["closed", "expired"] } as const;

export default async function LogisticParcelPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ filtre?: string }>;
}) {
  const { filtre } = await searchParams;
  const all = await listParcelPosts();
  const current = filtre === "choisies" || filtre === "terminees" || filtre === "toutes" ? filtre : undefined;
  const statuses: readonly PostStatus[] | null =
    current === "toutes" ? null : current ? TABS[current] : ["open"];
  const list = (all ?? []).filter((p) => !statuses || statuses.includes(p.status));
  const count = (s: readonly PostStatus[]) => (all ?? []).filter((p) => s.includes(p.status)).length;

  return (
    <AdminPage
      title="Annonces de colis"
      subtitle="Les demandes de livraison publiées par les clients dans l'app, avec leurs photos et les offres des livreurs."
    >
      <FilterTabs
        base="/admin/logistic/annonces-colis"
        param="filtre"
        current={current}
        options={[
          { value: undefined, label: "Ouvertes", count: count(["open"]) },
          { value: "choisies", label: "Livreur choisi", count: count(TABS.choisies) },
          { value: "terminees", label: "Terminées", count: count(TABS.terminees) },
          { value: "toutes", label: "Toutes", count: all?.length },
        ]}
      />
      {all === null ? (
        <EmptyState>Les annonces n&apos;ont pas pu être lues. Rechargez la page.</EmptyState>
      ) : list.length === 0 ? (
        <EmptyState>Aucune annonce ici.</EmptyState>
      ) : (
        <div className="space-y-4">
          {list.map((p) => (
            <PostCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </AdminPage>
  );
}

function PostCard({ p }: { p: ParcelPostRow }) {
  const status = STATUS[p.status];
  return (
    <article className="bg-card rounded-xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-semibold break-words">{p.description || CATEGORY[p.category] || "Objet"}</h2>
          <p className="text-muted-foreground mt-0.5 text-xs">Publiée le {formatDateTime(p.created_at)}</p>
        </div>
        <Pill tone={status.tone}>{status.label}</Pill>
      </div>

      {p.packages.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-3">
          {p.packages.map((k) => (
            <li key={k.ord} className="w-24 text-xs">
              {k.photo_url ? (
                <a href={k.photo_url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element -- URL signée du stockage privé */}
                  <img src={k.photo_url} alt={`Paquet ${k.ord}`} loading="lazy" className="size-24 rounded-lg border object-cover" />
                </a>
              ) : (
                <span className="bg-muted text-muted-foreground grid size-24 place-items-center rounded-lg text-center">
                  Photo indisponible
                </span>
              )}
              <span className="text-muted-foreground mt-1 block">{sizeLabel(k)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        <InfoGrid>
          <Info label="Départ">
            {placeLabel(p.from_zone)}
            <span className="text-muted-foreground block font-normal">{p.pickup_address}</span>
          </Info>
          <Info label="Arrivée">
            {placeLabel(p.to_zone)}
            <span className="text-muted-foreground block font-normal">{p.dropoff_address}</span>
          </Info>
          <Info label="Date souhaitée">{formatDate(p.wanted_date)}</Info>
          <Info label="Poids total">{weightLabel(p)}</Info>
          <Info label="Prix">{priceLabel(p)}</Info>
          <Info label="Client">
            {p.sender?.display_name ?? "—"}
            {p.sender?.phone && <Phone value={p.sender.phone} />}
          </Info>
        </InfoGrid>
      </div>

      {p.delivery && (
        <p className="mt-4 text-sm">
          <Link href={`/admin/logistic/envois/${p.delivery.id}`} className="text-primary hover:underline">
            Voir l&apos;envoi
          </Link>{" "}
          <span className="text-muted-foreground">· {DELIVERY_STATUS_LABELS[p.delivery.status]}</span>
        </p>
      )}

      <div className="mt-4 border-t pt-4">
        <h3 className="text-sm font-semibold">Offres des livreurs ({p.bids.length})</h3>
        {p.bids.length === 0 ? (
          <p className="text-muted-foreground mt-1 text-sm">Aucune offre pour le moment.</p>
        ) : (
          <ul className="mt-2 divide-y">
            {p.bids.map((b) => (
              <li key={b.id} className="flex flex-wrap items-start justify-between gap-2 py-2.5 text-sm">
                <div className="min-w-0">
                  {b.courier ? (
                    <Link href={`/admin/logistic/livreurs/${b.courier.id}`} className="font-medium hover:underline">
                      {b.courier.full_name}
                    </Link>
                  ) : (
                    "—"
                  )}
                  {b.courier && (
                    <span className="text-muted-foreground"> · {VEHICLE_LABELS[b.courier.vehicle] ?? b.courier.vehicle}</span>
                  )}
                  {b.courier?.phone && <Phone value={b.courier.phone} />}
                  {b.message && <p className="text-muted-foreground mt-0.5 break-words">{b.message}</p>}
                </div>
                <span className="flex items-center gap-2 font-semibold">
                  {BID_STATUS[b.status] && (
                    <Pill tone={b.status === "chosen" ? "emerald" : "amber"}>{BID_STATUS[b.status]}</Pill>
                  )}
                  {formatMoney(b.price, b.currency)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

function Phone({ value }: { value: string }) {
  return (
    <a href={`tel:${value.replace(/\s/g, "")}`} className="text-primary block font-normal hover:underline">
      {value}
    </a>
  );
}
