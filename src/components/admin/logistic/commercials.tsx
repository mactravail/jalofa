"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, UserPlus, X } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionResult } from "@/lib/actions/logistic";
import {
  addCommercial,
  checkCommercialReview,
  recordCommercialPayout,
  setCommercialActive,
  setCommercialKind,
} from "@/lib/actions/commercial-admin";
import { COMMERCIAL_KIND_LABELS, PAYOUT_METHOD_LABELS, fcfa } from "@/lib/commercial/format";
import type { CommercialKind, PayoutMethod } from "@/lib/commercial/types";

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

const field = "border-input bg-background h-10 w-full rounded-md border px-3 text-sm";

export function AddCommercialForm() {
  const { pending, run } = useRun();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<CommercialKind | "">("");
  return (
    <form
      className="bg-card grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (!kind) return;
        run(() => addCommercial(email, name, kind), "Commercial ajouté.", () => {
          setEmail("");
          setName("");
        });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="com-email">E-mail de son compte</Label>
        <Input id="com-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom@exemple.com" required autoComplete="off" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="com-name">Nom affiché (facultatif)</Label>
        <Input id="com-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du compte par défaut" maxLength={80} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="com-kind">Type</Label>
        <select id="com-kind" className={field} value={kind} onChange={(e) => setKind(e.target.value as CommercialKind)} required>
          <option value="" disabled>Choisir…</option>
          <option value="field">{COMMERCIAL_KIND_LABELS.field}</option>
          <option value="remote">{COMMERCIAL_KIND_LABELS.remote}</option>
        </select>
      </div>
      <Button type="submit" disabled={pending || !email.includes("@") || !kind}>
        {pending ? <Loader2 className="animate-spin" /> : <UserPlus />} Ajouter
      </Button>
    </form>
  );
}

export function CommercialActiveButton({ id, name, active }: { id: string; name: string; active: boolean }) {
  const { pending, run } = useRun();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!active || window.confirm(`Désactiver ${name} ? Il n'aura plus accès à son espace. Ses filleuls et ses gains restent enregistrés.`))
          run(() => setCommercialActive(id, name, !active), "Mis à jour.");
      }}
    >
      {pending && <Loader2 className="animate-spin" />}
      {active ? "Désactiver" : "Réactiver"}
    </Button>
  );
}

/** Passer un commercial de télétravail à terrain (ou l'inverse), tant qu'il n'a jamais été payé. */
export function CommercialKindButton({ id, name, active, kind }: { id: string; name: string; active: boolean; kind: CommercialKind }) {
  const { pending, run } = useRun();
  const next: CommercialKind = kind === "field" ? "remote" : "field";
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (window.confirm(`Passer ${name} en ${COMMERCIAL_KIND_LABELS[next].toLowerCase()} ? Tous ses gains seront calculés avec les règles ${COMMERCIAL_KIND_LABELS[next].toLowerCase()}. Impossible après un premier versement.`))
          run(() => setCommercialKind(id, name, active, next), "Mis à jour.");
      }}
    >
      {pending && <Loader2 className="animate-spin" />}
      Passer en {COMMERCIAL_KIND_LABELS[next].toLowerCase()}
    </Button>
  );
}

export function ReviewCheckButtons({ id }: { id: string }) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={pending} onClick={() => run(() => checkCommercialReview(id, "verified"), "Avis vérifié.")}>
        {pending ? <Loader2 className="animate-spin" /> : <Check />} Vérifié
      </Button>
      <Button size="sm" variant="outline" disabled={pending} onClick={() => setOpen(true)}>
        <X /> Refuser
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Refuser cet avis</DialogTitle>
            <DialogDescription>Le motif est montré au commercial. Il pourra renvoyer une autre capture.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor={`reason-${id}`}>Motif</Label>
            <Input id={`reason-${id}`} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Capture illisible, avis introuvable sur le store…" maxLength={200} />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button
              disabled={pending || !reason.trim()}
              onClick={() => run(() => checkCommercialReview(id, "rejected", reason), "Avis refusé.", () => setOpen(false))}
            >
              Refuser l&apos;avis
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/**
 * Formulaire de versement. Le montant affiché est calculé ici pour information ;
 * le serveur le recalcule avec les mêmes règles avant d'enregistrer.
 */
export function RecordPayoutForm({
  commercialId,
  today,
  validated,
}: {
  commercialId: string;
  today: string;
  validated: { validatedAt: string; amountFcfa: number }[];
}) {
  const { pending, run } = useRun();
  const [day, setDay] = useState(today);
  const [method, setMethod] = useState<PayoutMethod>("wave");
  const [reference, setReference] = useState("");
  const amount = useMemo(() => {
    const until = Date.parse(`${day}T23:59:59.999Z`);
    return validated.filter((e) => Date.parse(e.validatedAt) <= until).reduce((s, e) => s + e.amountFcfa, 0);
  }, [day, validated]);

  return (
    <form
      className="bg-card grid gap-3 rounded-xl border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (window.confirm(`Confirmer le versement de ${fcfa(amount)} par ${PAYOUT_METHOD_LABELS[method]} ? Faites-le d'abord dans Wave / Orange Money / la banque.`))
          run(() => recordCommercialPayout(commercialId, day, method, reference), "Versement enregistré.", () => setReference(""));
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="grid gap-1.5">
          <Label htmlFor="pay-day">Gains validés jusqu&apos;au</Label>
          <Input id="pay-day" type="date" value={day} max={today} onChange={(e) => setDay(e.target.value)} required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pay-method">Moyen</Label>
          <select id="pay-method" className={field} value={method} onChange={(e) => setMethod(e.target.value as PayoutMethod)}>
            {(Object.keys(PAYOUT_METHOD_LABELS) as PayoutMethod[]).map((m) => (
              <option key={m} value={m}>{PAYOUT_METHOD_LABELS[m]}</option>
            ))}
          </select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pay-ref">Référence de la transaction</Label>
          <Input id="pay-ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="ex. WAV-8F3K21" maxLength={80} required />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          À verser : <strong className="tabular-nums">{fcfa(amount)}</strong>
        </p>
        <Button type="submit" disabled={pending || amount <= 0 || !reference.trim()}>
          {pending && <Loader2 className="animate-spin" />} Marquer comme versé
        </Button>
      </div>
    </form>
  );
}
