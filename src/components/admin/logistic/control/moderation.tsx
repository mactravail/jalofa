"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EyeOff, ImageOff, Loader2, RotateCcw, Trash2 } from "lucide-react";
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
import {
  deleteReview,
  removeProfilePhoto,
  setReferralRewardStatus,
  setTripActive,
} from "@/lib/actions/logistic-control";

function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>, ok: string, after?: () => void) =>
    start(async () => {
      const res = await fn();
      if (res.ok) {
        toast.success(res.message ?? ok);
        after?.();
        router.refresh();
      } else toast.error(res.error);
    });
  return { pending, run };
}

export function DeleteReviewButton({ id }: { id: string }) {
  const { pending, run } = useRun();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (window.confirm("Supprimer cet avis ? Il disparaît de l'app et de la note du livreur. Impossible d'annuler."))
          run(() => deleteReview(id), "Avis supprimé.");
      }}
    >
      {pending ? <Loader2 className="animate-spin" /> : <Trash2 />} Supprimer
    </Button>
  );
}

export function RemovePhotoButton({ userId, compact }: { userId: string; compact?: boolean }) {
  const { pending, run } = useRun();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (window.confirm("Retirer cette photo de profil ? La personne est prévenue et pourra en mettre une autre."))
          run(() => removeProfilePhoto(userId), "Photo retirée.");
      }}
    >
      {pending ? <Loader2 className="animate-spin" /> : <ImageOff />} {compact ? "Retirer" : "Retirer la photo"}
    </Button>
  );
}

export function TripActiveButton({ id, active }: { id: string; active: boolean }) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  if (!active) {
    return (
      <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => setTripActive(id, true, null), "Voyage remis en ligne.")}>
        {pending ? <Loader2 className="animate-spin" /> : <RotateCcw />} Remettre
      </Button>
    );
  }
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <EyeOff /> Retirer
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Retirer ce voyage</DialogTitle>
            <DialogDescription>
              Il n&apos;est plus proposé aux clients. Les envois déjà payés ne changent pas. Le livreur reçoit votre motif.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="trip-note">Motif</Label>
            <Textarea id="trip-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button
              variant="destructive"
              disabled={pending || !note.trim()}
              onClick={() => run(() => setTripActive(id, false, note.trim()), "Voyage retiré.", () => setOpen(false))}
            >
              {pending && <Loader2 className="animate-spin" />} Retirer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const REWARD_STATUS = {
  available: "Disponible",
  used: "Utilisée",
  given: "Remise (cadeau)",
} as const;

export function RewardStatusSelect({
  id,
  status,
}: {
  id: string;
  status: keyof typeof REWARD_STATUS;
}) {
  const { pending, run } = useRun();
  return (
    <select
      aria-label="Statut de la récompense"
      disabled={pending}
      value={status}
      onChange={(e) =>
        run(
          () => setReferralRewardStatus(id, e.target.value as keyof typeof REWARD_STATUS),
          "Récompense mise à jour.",
        )
      }
      className="border-input bg-background h-8 rounded-md border px-2 text-xs"
    >
      {Object.entries(REWARD_STATUS).map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}
