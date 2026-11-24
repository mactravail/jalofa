import Link from "next/link";
import { ArrowRight, Plane } from "lucide-react";

import { DeliveryStatusBadge } from "@/components/admin/logistic/badges";
import { formatPrice, formatTimeAgo } from "@/lib/constants";
import { placeShort, type DeliveryRow } from "@/lib/logistic/data";
import { cn } from "@/lib/utils";

/** Morceaux d'interface communs aux pages Logistic (rendus côté serveur). */

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed p-10 text-center">
      <p className="text-muted-foreground text-sm">{children}</p>
    </div>
  );
}

export function SectionHeader({
  title,
  href,
  count,
}: {
  title: string;
  href?: string;
  count?: number;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="text-lg font-semibold">
        {title}
        {count !== undefined && (
          <span className="text-muted-foreground ml-2 text-sm font-normal">{count}</span>
        )}
      </h2>
      {href && (
        <Link
          href={href}
          className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm font-medium transition-colors"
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
      className="hover:bg-muted/50 flex items-center gap-3 p-4 transition-colors"
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate font-medium">
          {d.trip_id && <Plane className="text-muted-foreground size-3.5 shrink-0" />}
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
}: {
  base: string;
  param: string;
  current: string | undefined;
  options: { value: string | undefined; label: string; count?: number }[];
}) {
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
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {o.label}
              {o.count !== undefined && o.count > 0 && (
                <span className="text-muted-foreground ml-1.5 text-xs">{o.count}</span>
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
}: {
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("bg-card rounded-xl border p-4 sm:p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {title && <h2 className="font-semibold">{title}</h2>}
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
