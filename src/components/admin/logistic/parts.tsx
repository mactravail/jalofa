import Link from "next/link";
import { ArrowRight, Inbox, Plane } from "lucide-react";

import { DELIVERY_STRIPE, DeliveryStatusBadge } from "@/components/admin/logistic/badges";
import { TONES, type Tone } from "@/components/admin/tones";
import { formatPrice, formatTimeAgo } from "@/lib/constants";
import { placeShort, type DeliveryRow } from "@/lib/logistic/data";
import { cn } from "@/lib/utils";

/**
 * Morceaux d'interface communs aux pages Logistic (rendus côté serveur).
 * Couleur par défaut : l'orange de la rubrique Logistic du menu.
 */

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-card/50 flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center">
      <span className="bg-muted text-muted-foreground grid size-11 place-items-center rounded-full">
        <Inbox className="size-5" />
      </span>
      <p className="text-muted-foreground text-sm">{children}</p>
    </div>
  );
}

export function SectionHeader({
  title,
  href,
  count,
  tone = "orange",
}: {
  title: string;
  href?: string;
  count?: number;
  tone?: Tone;
}) {
  const t = TONES[tone];
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <span aria-hidden className={cn("h-5 w-1 rounded-full", t.solid)} />
        {title}
        {count !== undefined && (
          <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", t.tile)}>{count}</span>
        )}
      </h2>
      {href && (
        <Link
          href={href}
          className={cn("flex items-center gap-1 text-sm font-medium transition-opacity hover:opacity-75", t.text)}
        >
          Tout voir <ArrowRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

/** Une ligne d'envoi cliquable : trajet, expéditeur → livreur, prix, statut. */
export function DeliveryLine({ d }: { d: DeliveryRow }) {
  return (
    <Link
      href={`/admin/logistic/envois/${d.id}`}
      className="hover:bg-muted/50 relative flex items-center gap-3 p-4 pl-5 transition-colors"
    >
      <span
        aria-hidden
        className={cn("absolute top-3 bottom-3 left-0 w-1 rounded-r-full", DELIVERY_STRIPE[d.status] ?? "bg-muted")}
      />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate font-medium">
          {d.trip_id && <Plane className="size-3.5 shrink-0 text-sky-500" />}
          {placeShort(d.pickup_zone)} → {placeShort(d.dropoff_zone)}
          <span className="text-muted-foreground font-normal">· {Number(d.weight_kg)} kg</span>
        </p>
        <p className="text-muted-foreground mt-0.5 truncate text-xs">
          {d.sender?.display_name ?? "—"} → {d.courier?.full_name ?? "—"} ·{" "}
          <span suppressHydrationWarning>{formatTimeAgo(d.created_at)}</span>
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-sm font-semibold">{formatPrice(d.price_fcfa)}</span>
        <DeliveryStatusBadge status={d.status} />
      </div>
    </Link>
  );
}

/** Onglets-filtres sous forme de liens (`?statut=…`), sans état client. */
export function FilterTabs({
  base,
  param,
  current,
  options,
  tone = "orange",
}: {
  base: string;
  param: string;
  current: string | undefined;
  options: { value: string | undefined; label: string; count?: number }[];
  tone?: Tone;
}) {
  const t = TONES[tone];
  return (
    <div className="-mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="bg-muted inline-flex gap-1 rounded-lg p-1">
        {options.map((o) => {
          const active = o.value === current;
          const href = o.value ? `${base}?${param}=${o.value}` : base;
          return (
            <Link
              key={o.label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                active
                  ? cn(t.solid, "text-white shadow-sm")
                  : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
              )}
            >
              {o.label}
              {o.count !== undefined && o.count > 0 && (
                <span
                  className={cn(
                    "ml-1.5 rounded-full px-1.5 text-xs font-semibold",
                    active ? "bg-white/25 text-white" : t.tile,
                  )}
                >
                  {o.count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function InfoGrid({ children }: { children: React.ReactNode }) {
  return <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">{children}</dl>;
}

export function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="mt-0.5 break-words font-medium">{children ?? "—"}</dd>
    </div>
  );
}

export function Panel({
  title,
  children,
  action,
  className,
  icon: Icon,
  tone = "orange",
}: {
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: Tone;
}) {
  const t = TONES[tone];
  return (
    <section className={cn("bg-card relative overflow-hidden rounded-2xl border p-4 sm:p-5", className)}>
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-0.5", t.solid)} />
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {title && (
            <h2 className="flex items-center gap-2 font-semibold">
              {Icon && (
                <span className={cn("grid size-7 place-items-center rounded-lg", t.tile)}>
                  <Icon className="size-4" />
                </span>
              )}
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const DATE_TIME = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
const DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export function formatDateTime(iso: string | null | undefined) {
  return iso ? DATE_TIME.format(new Date(iso)) : "—";
}
export function formatDate(iso: string | null | undefined) {
  return iso ? DATE.format(new Date(iso)) : "—";
}
