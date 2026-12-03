import Link from "next/link";
import {
  ArrowRight,
  Ban,
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  Hourglass,
  Inbox,
  Lock,
  Package,
  PackageCheck,
  Plane,
  RotateCcw,
  Send,
  Split,
  TimerOff,
  Truck,
  User,
} from "lucide-react";

import { DELIVERY_STRIPE, DeliveryStatusBadge } from "@/components/admin/logistic/badges";
import { TONES, type Tone } from "@/components/admin/tones";
import { formatTimeAgo } from "@/lib/constants";
import { placeShort, type DeliveryRow } from "@/lib/logistic/data";
import { formatMoney, isRefundStatus, type DeliveryStatus } from "@/lib/logistic/labels";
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
  const tone = DELIVERY_TONE_OF[d.status] ?? "sky";
  const StatusIcon = DELIVERY_ICON[d.status] ?? Package;
  const toRefund = isRefundStatus(d.status) && d.payment_status === "held";
  return (
    <Link
      href={`/admin/logistic/envois/${d.id}`}
      className={cn(
        "hover:bg-muted/50 relative flex items-center gap-3 p-4 pl-5 transition-colors",
        toRefund && "bg-rose-500/5",
      )}
    >
      <span
        aria-hidden
        className={cn("absolute top-3 bottom-3 left-0 w-1 rounded-r-full", DELIVERY_STRIPE[d.status] ?? "bg-muted")}
      />
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", TONES[tone].tile)}>
        <StatusIcon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-1.5 font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-orange-500" />
            {placeShort(d.pickup_zone)}
          </span>
          {d.trip_id ? (
            <Plane className="size-3.5 shrink-0 text-sky-500" />
          ) : (
            <ArrowRight className="text-muted-foreground size-3.5 shrink-0" />
          )}
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-emerald-500" />
            {placeShort(d.dropoff_zone)}
          </span>
          <span className="text-muted-foreground font-normal">· {Number(d.weight_kg)} kg</span>
        </p>
        <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1">
            <User className="size-3 text-sky-600 dark:text-sky-400" />
            {d.sender?.display_name ?? "—"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Truck className="size-3 text-violet-600 dark:text-violet-400" />
            {d.courier?.full_name ?? "—"}
          </span>
          <span className="inline-flex items-center gap-1" suppressHydrationWarning>
            <Clock className="size-3 text-orange-600 dark:text-orange-400" />
            {formatTimeAgo(d.created_at)}
          </span>
        </p>
        {(d.leg || toRefund || d.payout_hold || d.currency === "EUR") && (
          <p className="mt-2 flex flex-wrap items-center gap-1.5">
            {d.currency === "EUR" && <Pill tone="blue">Euros</Pill>}
            {d.leg && (
              <Pill tone="violet" icon={Split}>
                Deux étapes · {d.leg === 1 ? "voyageur" : "livreur local"}
              </Pill>
            )}
            {toRefund && (
              <Pill tone="rose" icon={RotateCcw}>
                À rembourser
              </Pill>
            )}
            {d.payout_hold && (
              <Pill tone="rose" icon={Lock}>
                Versement bloqué
              </Pill>
            )}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span className={cn("text-sm font-bold", d.status === "delivered" && TONES.emerald.text)}>
          {formatMoney(d.price_fcfa, d.currency)}
        </span>
        <DeliveryStatusBadge status={d.status} />
      </div>
    </Link>
  );
}

/** Couleur de chaque étape (mêmes teintes que les pastilles de statut). */
const DELIVERY_TONE_OF: Record<DeliveryStatus, Tone> = {
  requested: "amber",
  awaiting_payment: "orange",
  pending: "amber",
  accepted: "sky",
  picked_up: "violet",
  delivered: "emerald",
  declined: "rose",
  cancelled: "rose",
  expired: "rose",
};

const DELIVERY_ICON: Record<DeliveryStatus, React.ComponentType<{ className?: string }>> = {
  requested: Send,
  awaiting_payment: CreditCard,
  pending: Hourglass,
  accepted: CircleCheck,
  picked_up: Truck,
  delivered: PackageCheck,
  declined: CircleX,
  cancelled: Ban,
  expired: TimerOff,
};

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

/** Case chiffrée cliquable, en couleur. `highlight` : pleine couleur quand le chiffre n'est pas nul. */
export function StatTile({
  icon: Icon,
  label,
  value,
  href,
  tone,
  highlight = false,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  href: string;
  tone: Tone;
  highlight?: boolean;
  /** Petit texte sous le libellé (un montant, par exemple). */
  hint?: string;
}) {
  const t = TONES[tone];
  const hot = highlight && value > 0;
  return (
    <Link
      href={href}
      className={cn(
        "relative flex flex-col gap-3 overflow-hidden rounded-2xl border p-4 transition-colors hover:border-foreground/20",
        t.border,
        hot ? t.soft : "bg-card",
      )}
    >
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1", t.solid)} />
      <span
        className={cn(
          "grid size-9 place-items-center rounded-xl",
          hot ? cn(t.solid, "text-white") : t.tile,
        )}
      >
        <Icon className="size-4" />
      </span>
      <div>
        <p className={cn("text-2xl leading-none font-bold tabular-nums", t.text)}>{value}</p>
        <p className="text-muted-foreground mt-1.5 text-xs">{label}</p>
        {hint && <p className={cn("mt-1 text-xs font-semibold", t.text)}>{hint}</p>}
      </div>
    </Link>
  );
}

/** Petite pastille colorée. */
export function Pill({
  tone,
  icon: Icon,
  children,
}: {
  tone: Tone;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", TONES[tone].tile)}>
      {Icon && <Icon className="size-3" />}
      {children}
    </span>
  );
}

/** Photo de profil, ou initiales dans un rond coloré. */
export function PersonAvatar({ name, photo, tone }: { name: string; photo?: string; tone: Tone }) {
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element -- photo du stockage Supabase
    return <img src={photo} alt="" className="size-10 shrink-0 rounded-full object-cover" />;
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold", TONES[tone].tile)}>
      {initials || "?"}
    </span>
  );
}