import { Award, BadgeCheck, Globe } from "lucide-react";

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
 * Pastilles de Jalofa Logistic. Décision du propriétaire (26/11/2026) : l'admin
 * est en couleur pour se lire d'un coup d'œil. Une couleur par étape, toujours
 * la même : ambre = attend quelqu'un, bleu = confirmé, violet = en route,
 * vert = livré / versé, rouge = refusé, annulé, sans réponse.
 */
const GREEN = "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400";
const AMBER = "bg-amber-500/15 text-amber-700 dark:text-amber-400";
const ORANGE = "bg-orange-500/15 text-orange-700 dark:text-orange-400";
const SKY = "bg-sky-500/15 text-sky-700 dark:text-sky-400";
const VIOLET = "bg-violet-500/15 text-violet-700 dark:text-violet-400";
const ROSE = "bg-rose-500/15 text-rose-700 dark:text-rose-400";

const DELIVERY_TONE: Record<DeliveryStatus, string> = {
  requested: AMBER,
  awaiting_payment: ORANGE,
  pending: AMBER,
  accepted: SKY,
  picked_up: VIOLET,
  delivered: GREEN,
  declined: ROSE,
  cancelled: ROSE,
  expired: ROSE,
};

/** Couleur pleine du statut, pour le trait de côté d'une ligne d'envoi. */
export const DELIVERY_STRIPE: Record<DeliveryStatus, string> = {
  requested: "bg-amber-500",
  awaiting_payment: "bg-orange-500",
  pending: "bg-amber-500",
  accepted: "bg-sky-500",
  picked_up: "bg-violet-500",
  delivered: "bg-emerald-500",
  declined: "bg-rose-500",
  cancelled: "bg-rose-500",
  expired: "bg-rose-500",
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent font-medium", DELIVERY_TONE[status] ?? "bg-muted text-muted-foreground")}>
      {DELIVERY_STATUS_LABELS[status] ?? status}
    </Badge>
  );
}

const PAYMENT_TONE: Record<PaymentStatus, string> = {
  awaiting: "bg-muted text-muted-foreground",
  held: AMBER,
  released: GREEN,
  refunded: SKY,
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent font-medium", PAYMENT_TONE[status])}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}

const COURIER_TONE: Record<CourierStatus, string> = {
  pending: AMBER,
  approved: GREEN,
  suspended: ROSE,
  rejected: "bg-muted text-muted-foreground",
};

export function CourierStatusBadge({ status }: { status: CourierStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent font-medium", COURIER_TONE[status])}>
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

/** GP validé pour l'international (20261217000001). */
export function InternationalGpBadge() {
  return (
    <Badge variant="outline" className="gap-1 border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-400">
      <Globe className="size-3" /> GP international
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
          online ? "bg-emerald-500 ring-2 ring-emerald-500/25" : "bg-muted-foreground/40",
        )}
      />
      {online ? "En ligne" : "Hors ligne"}
    </span>
  );
}
