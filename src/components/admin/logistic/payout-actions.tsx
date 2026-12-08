"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, Check, Loader2 } from "lucide-react";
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
import { setPayoutHold } from "@/lib/actions/logistic-payouts";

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
