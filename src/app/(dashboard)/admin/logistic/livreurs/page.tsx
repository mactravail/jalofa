import Link from "next/link";
import {
  AlertTriangle,
  Ban,
  BadgeCheck,
  Bike,
  Car,
  CircleCheck,
  Clock,
  FileCheck2,
  FileWarning,
  Globe2,
  Hourglass,
  Package,
  Phone,
  Plane,
  Radio,
  Tag,
  Users,
} from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { CourierActions } from "@/components/admin/logistic/actions";
import {
  CertifiedBadge,
  CourierStatusBadge,
  InternationalGpBadge,
  OnlineDot,
} from "@/components/admin/logistic/badges";
import { EmptyState, FilterTabs, PersonAvatar, Pill, StatTile } from "@/components/admin/logistic/parts";
import { TONES, type Tone } from "@/components/admin/tones";
import { formatPrice, formatTimeAgo } from "@/lib/constants";
import { listCouriers, type CourierRow } from "@/lib/logistic/data";
import { getProfilePhotoUrls } from "@/lib/logistic/control-data";
import { VEHICLE_LABELS, type CourierStatus, type Vehicle } from "@/lib/logistic/labels";
import { cn } from "@/lib/utils";

/**
 * Page Livreurs, en couleur pour se lire d'un coup d'œil (demande du
 * propriétaire, 03/12/2026). Mêmes couleurs que les pastilles de statut :
 * ambre = à valider, vert = validé, rouge = suspendu, gris = refusé ;
 * turquoise = en ligne, bleu = certifié.
 */

const FILTERS = ["pending", "approved", "en_ligne", "certifies", "gp_international", "suspended", "rejected"] as const;
type Filter = (typeof FILTERS)[number];

const STATUS_TONE: Record<CourierStatus, Tone> = {
  pending: "amber",
  approved: "emerald",
  suspended: "rose",
  rejected: "blue",
};

const VEHICLE_ICON: Record<Vehicle, React.ComponentType<{ className?: string }>> = {
  moto: Bike,
  voiture: Car,
  velo: Bike,
  avion: Plane,
  autre: Package,
};

const ZONE: Record<"africa" | "europe" | "international", { label: string; tone: Tone }> = {
  africa: { label: "Afrique · FCFA", tone: "amber" },
  europe: { label: "Europe · €", tone: "blue" },
  international: { label: "International · €", tone: "violet" },
};

const isOnline = (c: CourierRow) => c.status === "approved" && c.is_available;
const isCertified = (c: CourierRow) => c.status === "approved" && !!c.certified_at;
/** GP validé pour l'international (20261217000001). */
const isInternationalGp = (c: CourierRow) => c.status === "approved" && !!c.international_gp;
const hasIdCard = (c: CourierRow) => !!(c.id_card_front_path && c.id_card_back_path);
const canBePaid = (c: CourierRow) => !!(c.payout_number || c.payout_iban);

export default async function LogisticCouriersPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const filter = FILTERS.find((f) => f === statut);
  const all = await listCouriers();
  // Photos de profil (un seul compte = une seule photo, §0.25).
  const photos = await getProfilePhotoUrls(all.map((c) => c.id));

  const matches: Record<Filter, (c: CourierRow) => boolean> = {
    pending: (c) => c.status === "pending",
    approved: (c) => c.status === "approved",
    en_ligne: isOnline,
    certifies: isCertified,
    gp_international: isInternationalGp,
    suspended: (c) => c.status === "suspended",
    rejected: (c) => c.status === "rejected",
  };
  const count = (f: Filter) => all.filter(matches[f]).length;
  const couriers = filter ? all.filter(matches[filter]) : all;

  const base = "/admin/logistic/livreurs";
  const href = (f: Filter) => `${base}?statut=${f}`;

  return (
    <AdminPage
      title="Livreurs"
      subtitle="Vérifiez la carte d'identité avant de valider. Un livreur non validé ne reçoit aucune demande."
    >
      {/* Les chiffres en tête : un clic ouvre la liste filtrée. */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatTile tone="sky" icon={Users} label="Livreurs" value={all.length} href={base} />
        <StatTile
          tone="amber"
          icon={Hourglass}
          label="À valider"
          value={count("pending")}
          href={href("pending")}
          highlight
        />
        <StatTile tone="emerald" icon={CircleCheck} label="Validés" value={count("approved")} href={href("approved")} />
        <StatTile tone="teal" icon={Radio} label="En ligne" value={count("en_ligne")} href={href("en_ligne")} />
        <StatTile tone="blue" icon={BadgeCheck} label="Certifiés" value={count("certifies")} href={href("certifies")} />
        <StatTile
          tone="rose"
          icon={Ban}
          label="Suspendus"
          value={count("suspended")}
          href={href("suspended")}
          highlight
        />
      </div>

      <FilterTabs
        base={base}
        param="statut"
        current={filter}
        tone="emerald"
        options={[
          { value: undefined, label: "Tous", count: all.length },
          { value: "pending", label: "À valider", count: count("pending") },
          { value: "approved", label: "Validés", count: count("approved") },
          { value: "en_ligne", label: "En ligne", count: count("en_ligne") },
          { value: "certifies", label: "Certifiés", count: count("certifies") },
          { value: "gp_international", label: "GP international", count: count("gp_international") },
          { value: "suspended", label: "Suspendus", count: count("suspended") },
          { value: "rejected", label: "Refusés", count: count("rejected") },
        ]}
      />
      {couriers.length === 0 ? (
        <EmptyState>Aucun livreur ici.</EmptyState>
      ) : (
        <div className="bg-card divide-y overflow-hidden rounded-2xl border">
          {couriers.map((c) => {
            const tone = STATUS_TONE[c.status];
            const VehicleIcon = VEHICLE_ICON[c.vehicle] ?? Package;
            const zone = c.payment_zone ? ZONE[c.payment_zone] : null;
            return (
              <div
                key={c.id}
                className={cn(
                  "relative flex flex-wrap items-center gap-3 p-4 pl-5",
                  c.status === "pending" && "bg-amber-500/5",
                  c.status === "suspended" && "bg-rose-500/5",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-3 bottom-3 left-0 w-1 rounded-r-full",
                    c.status === "rejected" ? "bg-muted-foreground/40" : TONES[tone].solid,
                  )}
                />
                <PersonAvatar name={c.full_name} photo={photos.get(c.id)} tone={tone} />
                <Link href={`/admin/logistic/livreurs/${c.id}`} className="group min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <span className="truncate group-hover:underline">{c.full_name}</span>
                    <CourierStatusBadge status={c.status} />
                    {isCertified(c) && <CertifiedBadge />}
                    {isInternationalGp(c) && <InternationalGpBadge />}
                    {c.status === "approved" && <OnlineDot online={c.is_available} />}
                  </p>
                  <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="inline-flex items-center gap-1">
                      <VehicleIcon className="size-3 text-violet-600 dark:text-violet-400" />
                      {VEHICLE_LABELS[c.vehicle]}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3 text-emerald-600 dark:text-emerald-400" />
                      {c.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Tag className="size-3 text-orange-600 dark:text-orange-400" />
                      {c.price_per_kg ? `${formatPrice(c.price_per_kg)}/kg` : "Prix non fixé"}
                    </span>
                    <span className="inline-flex items-center gap-1" suppressHydrationWarning>
                      <Clock className="size-3 text-sky-600 dark:text-sky-400" />
                      inscrit {formatTimeAgo(c.created_at)}
                    </span>
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-1.5">
                    {zone && (
                      <Pill tone={zone.tone} icon={Globe2}>
                        {zone.label}
                      </Pill>
                    )}
                    {c.status === "pending" &&
                      (c.documents_received_at ? (
                        <Pill tone="emerald" icon={FileCheck2}>
                          Documents reçus
                        </Pill>
                      ) : hasIdCard(c) ? (
                        <Pill tone="sky" icon={FileCheck2}>
                          Pièce d&apos;identité envoyée, à vérifier
                        </Pill>
                      ) : (
                        <Pill tone="amber" icon={FileWarning}>
                          Pièce d&apos;identité manquante
                        </Pill>
                      ))}
                    {c.status === "approved" && !canBePaid(c) && (
                      <Pill tone="rose" icon={AlertTriangle}>
                        Aucun compte pour le payer
                      </Pill>
                    )}
                  </p>
                  {c.status_note && (
                    <p className="mt-2 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400">
                      Motif : {c.status_note}
                    </p>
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
            );
          })}
        </div>
      )}
    </AdminPage>
  );
}
