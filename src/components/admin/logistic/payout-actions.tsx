"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, Check, Loader2, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/actions/logistic";
import { setPayoutHold, validateStripePayouts } from "@/lib/actions/logistic-payouts";
import { formatMoney } from "@/lib/logistic/labels";

/** Lance une action serveur, affiche le résultat, rafraîchit la page. */
function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (action: () => Promise<ActionResult>, success: string, after?: () => void) =>
    start(async () => {
      const res = await action();
      if (res.ok) {
        toast.success(res.message ?? success);
        after?.();
        router.refresh();
      } else {
        toast.error(res.error);
      }
    });
  return { pending, run };
}

/** Boîte de dialogue qui demande un texte (motif du blocage). */
function TextDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  confirm,
  destructive,
  pending,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  label: string;
  confirm: string;
  destructive?: boolean;
  pending: boolean;
  onConfirm: (text: string) => void;
}) {
  const [text, setText] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="hold-text">{label}</Label>
          <Textarea id="hold-text" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
          <Button
            variant={destructive ? "destructive" : "default"}
            disabled={pending || !text.trim()}
            onClick={() => onConfirm(text.trim())}
          >
            {pending && <Loader2 className="animate-spin" />} {confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
/**
 * Versements Stripe du lundi (euros) : un transfert Stripe par envoi vers le
 * compte Stripe du GP. Rien ne part sans ce clic de l'admin.
 */
export function StripeValidateButton({
  total,
  count,
  couriers,
  courierId,
  name,
}: {
  /** Centimes d'euro. */
  total: number;
  count: number;
  couriers: number;
  /** Un seul livreur (sinon tous ceux de la liste). */
  courierId?: string;
  name?: string;
}) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  const label = courierId ? "Valider" : "Valider les versements Stripe";
  return (
    <>
      <Button size={courierId ? "sm" : "default"} variant={courierId ? "outline" : "default"} onClick={() => setOpen(true)}>
        <Wallet /> {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {courierId ? `Verser à ${name} par Stripe` : "Valider les versements Stripe"}
            </DialogTitle>
            <DialogDescription>
              Stripe va envoyer {formatMoney(total, "EUR")} ({count} envoi{count > 1 ? "s" : ""}
              {courierId ? "" : `, ${couriers} livreur${couriers > 1 ? "s" : ""}`}) sur le compte Stripe
              {courierId || couriers === 1 ? " du livreur" : " des livreurs"}, puis sur leur banque. Les envois
              bloqués ne partent pas. Les frais Stripe restent sur la part de Jalofa. Cette action ne
              s&apos;annule pas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button
              disabled={pending}
              onClick={() => run(() => validateStripePayouts(courierId), "Versements envoyés", () => setOpen(false))}
            >
              {pending && <Loader2 className="animate-spin" />} Envoyer {formatMoney(total, "EUR")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Suspendre (avec motif) ou rendre le versement d'un envoi au livreur. */
export function PayoutHoldButton({
  deliveryId,
  courierId,
  held,
}: {
  deliveryId: string;
  courierId: string | null;
  held: boolean;
}) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  if (held) {
    return (
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() =>
          run(() => setPayoutHold({ deliveryId, courierId, hold: false, reason: null }), "Versement rendu possible")
        }
      >
        {pending ? <Loader2 className="animate-spin" /> : <Check />} Débloquer
      </Button>
    );
  }
  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        <Ban /> Bloquer
      </Button>
      <TextDialog
        open={open}
        onOpenChange={setOpen}
        title="Bloquer le versement de cet envoi"
        description="L'argent reste chez Jalofa tant que vous ne le débloquez pas (travail non effectué, litige…). Le livreur reçoit une notification avec le motif."
        label="Motif (montré au livreur)"
        confirm="Bloquer"
        destructive
        pending={pending}
        onConfirm={(reason) =>
          run(() => setPayoutHold({ deliveryId, courierId, hold: true, reason }), "Versement bloqué", () => setOpen(false))
        }
      />
    </>
  );
}
