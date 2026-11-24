import { Award, BadgeCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { SenderBadge } from "@/lib/logistic/data";
import {
  COURIER_STATUS_LABELS,
  DELIVERY_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  SENDER_BADGE_LABELS,
  type CourierStatus,
  type DeliveryStatus,
  type PaymentStatus,
} from "@/lib/logistic/labels";
import { cn } from "@/lib/utils";

/**
 * Pastilles de Jalofa Logistic. Décision du propriétaire : vert pour « livré »,
 * ambre pour « en recherche / en attente », et seulement sur les pastilles. Le
 * reste suit le monochrome de la marque.
 */
const GREEN = "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400";
const AMBER = "bg-amber-500/15 text-amber-700 dark:text-amber-400";

const DELIVERY_TONE: Record<DeliveryStatus, string> = {
  awaiting_payment: "border-border text-muted-foreground bg-transparent",
  pending: AMBER,
  accepted: "bg-secondary text-secondary-foreground",
  picked_up: "bg-primary text-primary-foreground",
  delivered: GREEN,
  declined: "bg-destructive/10 text-destructive",
  cancelled: "bg-destructive/10 text-destructive",
  expired: "bg-destructive/10 text-destructive",
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent", DELIVERY_TONE[status])}>
      {DELIVERY_STATUS_LABELS[status]}
    </Badge>
  );
}

const PAYMENT_TONE: Record<PaymentStatus, string> = {
  awaiting: "border-border text-muted-foreground",
  held: AMBER,
  released: GREEN,
  refunded: "bg-secondary text-secondary-foreground",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent", PAYMENT_TONE[status])}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}

const COURIER_TONE: Record<CourierStatus, string> = {
  pending: AMBER,
  approved: GREEN,
  suspended: "bg-destructive/10 text-destructive",
  rejected: "bg-muted text-muted-foreground",
};

export function CourierStatusBadge({ status }: { status: CourierStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent", COURIER_TONE[status])}>
      {COURIER_STATUS_LABELS[status]}
    </Badge>
  );
}

/** Livreur certifié par Jalofa. */
export function CertifiedBadge() {
  return (
    <Badge variant="outline" className="gap-1 border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400">
      <BadgeCheck className="size-3" /> Certifié
    </Badge>
  );
}

const CLIENT_BADGE_TONE: Record<SenderBadge, string> = {
  bronze: "bg-orange-700/12 text-orange-800 dark:text-orange-300",
  silver: "bg-slate-400/20 text-slate-700 dark:text-slate-300",
  gold: "bg-yellow-400/25 text-yellow-800 dark:text-yellow-300",
};

/** Badge d'un meilleur client (Bronze, Argent, Or). */
export function ClientBadge({ badge }: { badge: SenderBadge }) {
  return (
    <Badge variant="outline" className={cn("gap-1 border-transparent", CLIENT_BADGE_TONE[badge])}>
      <Award className="size-3" /> {SENDER_BADGE_LABELS[badge]}
    </Badge>
  );
}

export function OnlineDot({ online }: { online: boolean }) {
  return (
    <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
      <span
        className={cn(
          "size-2 rounded-full",
          online ? "bg-emerald-500" : "bg-muted-foreground/40",
        )}
      />
      {online ? "En ligne" : "Hors ligne"}
    </span>
  );
}
