"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Loader2, Pencil } from "lucide-react";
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
import {
  recordSettlement,
  setFeeRate,
  setPayinFees,
  type ActionResult,
} from "@/lib/actions/logistic";
import { formatPrice } from "@/lib/constants";
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/logistic/labels";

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

const digits = (v: string) => v.replace(/[^0-9]/g, "");
const decimal = (v: string) => v.replace(",", ".").replace(/[^0-9.]/g, "");

// ------------------------------------------------------------ taux de frais
export function FeeRateRow({
  method,
  bictorysPercent,
  bictorysFixed,
  operatorPercent,
  operatorFixed,
}: {
  method: PaymentMethod;
  bictorysPercent: number;
  bictorysFixed: number;
  operatorPercent: number;
  operatorFixed: number;
}) {
  const { pending, run } = useRun();
  const [bp, setBp] = useState(String(bictorysPercent));
  const [bf, setBf] = useState(String(bictorysFixed));
  const [op, setOp] = useState(String(operatorPercent));
  const [of, setOf] = useState(String(operatorFixed));
  const changed =
    Number(bp) !== bictorysPercent ||
    Number(bf) !== bictorysFixed ||
    Number(op) !== operatorPercent ||
    Number(of) !== operatorFixed;

  return (
    <div className="grid grid-cols-2 items-end gap-3 p-4 sm:grid-cols-[8rem_repeat(4,minmax(0,1fr))_auto]">
      <p className="col-span-2 font-medium sm:col-span-1 sm:self-center">{PAYMENT_METHOD_LABELS[method]}</p>
      <div className="space-y-1">
        <Label className="text-muted-foreground text-xs">Bictorys %</Label>
        <Input inputMode="decimal" value={bp} onChange={(e) => setBp(decimal(e.target.value))} />
      </div>
      <div className="space-y-1">
        <Label className="text-muted-foreground text-xs">Bictorys fixe (FCFA)</Label>
        <Input inputMode="numeric" value={bf} onChange={(e) => setBf(digits(e.target.value))} />
      </div>
      <div className="space-y-1">
        <Label className="text-muted-foreground text-xs">Opérateur %</Label>
        <Input inputMode="decimal" value={op} onChange={(e) => setOp(decimal(e.target.value))} />
      </div>
      <div className="space-y-1">
        <Label className="text-muted-foreground text-xs">Opérateur fixe (FCFA)</Label>
        <Input inputMode="numeric" value={of} onChange={(e) => setOf(digits(e.target.value))} />
      </div>
      <Button
        size="sm"
        className="col-span-2 sm:col-span-1"
        disabled={pending || !changed}
        onClick={() =>
          run(
            () =>
              setFeeRate({
                method: method as "wave" | "orange_money" | "card",
                bictorysPercent: Number(bp || 0),
                bictorysFixed: Number(bf || 0),
                operatorPercent: Number(op || 0),
                operatorFixed: Number(of || 0),
              }),
            "Taux enregistrés",
          )
        }
      >
        {pending && <Loader2 className="animate-spin" />} Enregistrer
      </Button>
    </div>
  );
}

// ------------------------------------------------- frais réels d'un paiement
export function PayinFeesButton({
  payinId,
  amount,
  bictorysFee,
  operatorFee,
  estimated,
}: {
  payinId: string;
  amount: number;
  bictorysFee: number;
  operatorFee: number;
  estimated: boolean;
}) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  const [b, setB] = useState(estimated ? "" : String(bictorysFee));
  const [o, setO] = useState(estimated ? "" : String(operatorFee));

  return (
    <>
      <Button size="icon-sm" variant="ghost" aria-label="Saisir les frais réels" onClick={() => setOpen(true)}>
        <Pencil />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Frais réels de ce paiement</DialogTitle>
            <DialogDescription>
              Paiement de {formatPrice(amount)}. Recopiez les frais indiqués sur le relevé Bictorys.
              Estimation actuelle : {formatPrice(bictorysFee)} Bictorys + {formatPrice(operatorFee)}{" "}
              opérateur. Laissez vide pour revenir à l&apos;estimation.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="pf-b">Commission Bictorys (FCFA)</Label>
              <Input id="pf-b" inputMode="numeric" value={b} onChange={(e) => setB(digits(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-o">Frais opérateur (FCFA)</Label>
              <Input id="pf-o" inputMode="numeric" value={o} onChange={(e) => setO(digits(e.target.value))} />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button
              disabled={pending}
              onClick={() =>
                run(
                  () =>
                    setPayinFees({
                      payinId,
                      bictorysFee: b === "" ? null : Number(b),
                      operatorFee: o === "" ? null : Number(o),
                    }),
                  "Frais enregistrés",
                  () => setOpen(false),
                )
              }
            >
              {pending && <Loader2 className="animate-spin" />} Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ------------------------------------------------ reversement Bictorys reçu
export type UnsettledPayin = {
  id: string;
  paid_at: string;
  amount_paid_fcfa: number;
  net_expected_fcfa: number;
  refunded_fcfa: number;
  payment_method: PaymentMethod;
  sender_name: string | null;
};

export function SettlementButton({ payins }: { payins: UnsettledPayin[] }) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");

  const expected = useMemo(
    () => payins.filter((p) => selected.has(p.id)).reduce((s, p) => s + p.net_expected_fcfa, 0),
    [payins, selected],
  );
  const gap = amount ? Number(amount) - expected : null;
  const toggle = (id: string) =>
    setSelected((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)} disabled={payins.length === 0}>
        <Banknote /> Enregistrer un reversement reçu
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Reversement Bictorys reçu sur le Wave pro</DialogTitle>
            <DialogDescription>
              Cochez les paiements clients couverts par ce reversement, puis indiquez le montant
              réellement reçu sur le Wave professionnel de Jalofa.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-64 divide-y overflow-y-auto rounded-lg border text-sm">
            {payins.map((p) => (
              <label key={p.id} className="hover:bg-muted/50 flex cursor-pointer items-center gap-3 px-3 py-2">
                <input
                  type="checkbox"
                  className="size-4"
                  checked={selected.has(p.id)}
                  onChange={() => toggle(p.id)}
                />
                <span className="min-w-0 flex-1 truncate">
                  {new Date(p.paid_at).toLocaleDateString("fr-FR")} · {p.sender_name ?? "—"} ·{" "}
                  {PAYMENT_METHOD_LABELS[p.payment_method]}
                  {p.refunded_fcfa > 0 ? " · remboursé" : ""}
                </span>
                <span className="text-muted-foreground text-xs">{formatPrice(p.amount_paid_fcfa)}</span>
                <span className="font-medium">{formatPrice(p.net_expected_fcfa)}</span>
              </label>
            ))}
          </div>
          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
              onClick={() =>
                setSelected(selected.size === payins.length ? new Set() : new Set(payins.map((p) => p.id)))
              }
            >
              {selected.size === payins.length ? "Tout décocher" : "Tout cocher"}
            </button>
            <span>
              Net attendu : <strong>{formatPrice(expected)}</strong>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="st-amount">Montant reçu (FCFA)</Label>
              <Input id="st-amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(digits(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-date">Reçu le</Label>
              <Input id="st-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-ref">Référence de la transaction Wave</Label>
              <Input id="st-ref" value={reference} onChange={(e) => setReference(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-note">Note (facultatif)</Label>
              <Input id="st-note" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          </div>
          {gap !== null && selected.size > 0 && (
            <p className={gap === 0 ? "text-sm text-emerald-600" : "text-destructive text-sm"}>
              {gap === 0
                ? "Conforme au net attendu."
                : `Écart de ${gap > 0 ? "+" : ""}${gap.toLocaleString("fr-FR")} FCFA : vérifiez les frais réels sur le relevé Bictorys.`}
            </p>
          )}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button
              disabled={pending || selected.size === 0 || !amount || !reference.trim()}
              onClick={() =>
                run(
                  () =>
                    recordSettlement({
                      amount: Number(amount),
                      reference,
                      receivedAt: date ? new Date(`${date}T12:00:00Z`).toISOString() : null,
                      payinIds: [...selected],
                      note: note.trim() || null,
                    }),
                  "Reversement enregistré",
                  () => {
                    setOpen(false);
                    setSelected(new Set());
                    setAmount("");
                    setReference("");
                    setNote("");
                  },
                )
              }
            >
              {pending && <Loader2 className="animate-spin" />} Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
