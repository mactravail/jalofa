"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, BadgeCheck, Ban, Check, CheckCircle2, Globe, Loader2, RotateCcw, Wallet } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  markPartialRefund,
  openIncident,
  recordPayout,
  resolveIncident,
  setCourierCertified,
  setCourierDocuments,
  setCourierInternationalGp,
  setCourierStatus,
  reviewSenderId,
  setSenderBadge,
  setSenderSuspension,
  type ActionResult,
} from "@/lib/actions/logistic";
import type { SenderBadge } from "@/lib/logistic/data";
import { formatPrice } from "@/lib/constants";
import {
  INCIDENT_KIND_LABELS,
  PAYOUT_METHOD_LABELS,
  PAYOUT_METHODS_BY_CURRENCY,
  SENDER_BADGE_LABELS,
  SENDER_BADGES,
  formatIban,
  formatMoney,
  type Currency,
  type CourierStatus,
  type IncidentKind,
  ADMIN_INCIDENT_KINDS,
  type PayoutMethod,
} from "@/lib/logistic/labels";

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

export const selectClass =
  "border-input bg-background h-9 w-full rounded-md border px-2.5 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Boîte de dialogue qui demande un texte (motif, résolution…). */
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
          <Label htmlFor="dlg-text">{label}</Label>
          <Textarea id="dlg-text" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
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

// ------------------------------------------------------------------- livreurs
export function CourierActions({
  id,
  name,
  status,
  documentsReceived,
  compact = false,
}: {
  id: string;
  name: string;
  status: CourierStatus;
  /** Carte d'identité + formulaire signé déjà notés comme reçus par e-mail. */
  documentsReceived: boolean;
  compact?: boolean;
}) {
  const { pending, run } = useRun();
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const size = compact ? "sm" : "default";
  // Demande en attente : on la refuse (motif montré, nouvelle demande possible).
  const refusing = status === "pending";

  const set = (next: CourierStatus, note: string | null, msg: string, after?: () => void) =>
    run(() => setCourierStatus(id, next, note), msg, after);

  // La base exige les documents reçus avant toute validation : l'admin le
  // confirme d'abord, puis la validation part dans la foulée.
  const approve = () =>
    documentsReceived ? set("approved", null, `${name} validé`) : setDocsOpen(true);
  const approveWithDocuments = () =>
    run(
      async () => {
        const docs = await setCourierDocuments(id, true);
        if (!docs.ok) return docs;
        return setCourierStatus(id, "approved", null);
      },
      `${name} validé`,
      () => setDocsOpen(false),
    );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "approved" && (
        <Button size={size} disabled={pending} onClick={approve}>
          {pending ? <Loader2 className="animate-spin" /> : <Check />}
          {status === "suspended" ? "Réactiver" : "Valider"}
        </Button>
      )}
      <Dialog open={docsOpen} onOpenChange={setDocsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Documents de {name} reçus ?</DialogTitle>
            <DialogDescription>
              Avant de valider, vérifiez que vous avez reçu par e-mail la carte d&apos;identité et
              le formulaire signé de cette personne.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Pas encore</DialogClose>
            <Button disabled={pending} onClick={approveWithDocuments}>
              {pending && <Loader2 className="animate-spin" />} Oui, reçus : valider
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {(status === "pending" || status === "approved") && (
        <Button
          size={size}
          variant="outline"
          disabled={pending}
          onClick={() => setSuspendOpen(true)}
        >
          <Ban /> {refusing ? "Refuser" : "Suspendre"}
        </Button>
      )}
      {status === "suspended" && !compact && (
        <Button
          size={size}
          variant="ghost"
          disabled={pending}
          onClick={() => set("pending", null, `${name} remis en attente de validation`)}
        >
          <RotateCcw /> Remettre à valider
        </Button>
      )}
      <TextDialog
        open={suspendOpen}
        onOpenChange={setSuspendOpen}
        title={refusing ? `Refuser la demande de ${name} ?` : `Suspendre ${name} ?`}
        description={
          refusing
            ? "Le motif est montré à la personne dans l'app : elle peut corriger et renvoyer sa demande. Son compte client reste actif."
            : "Le livreur passe hors ligne et ne reçoit plus aucune demande. Le motif lui est montré. Son compte client (envoi de colis) reste actif."
        }
        label="Motif"
        confirm={refusing ? "Refuser" : "Suspendre"}
        destructive
        pending={pending}
        onConfirm={(note) =>
          refusing
            ? set("rejected", note, `Demande de ${name} refusée`, () => setSuspendOpen(false))
            : set("suspended", note, `${name} suspendu`, () => setSuspendOpen(false))
        }
      />
    </div>
  );
}

/** Fiche livreur : noter ou annuler la réception des documents par e-mail. */
export function CourierDocumentsToggle({ id, received }: { id: string; received: boolean }) {
  const { pending, run } = useRun();
  return (
    <Button
      size="sm"
      variant={received ? "ghost" : "outline"}
      disabled={pending}
      onClick={() =>
        run(
          () => setCourierDocuments(id, !received),
          received ? "Réception annulée" : "Documents notés comme reçus",
        )
      }
    >
      {pending ? <Loader2 className="animate-spin" /> : received ? <RotateCcw /> : <CheckCircle2 />}
      {received ? "Annuler la réception" : "Marquer comme reçus"}
    </Button>
  );
}

/** Fiche livreur : certifier (badge « Certifié Jalofa ») ou retirer la certification. */
export function CourierCertifyToggle({
  id,
  name,
  certified,
  approved,
}: {
  id: string;
  name: string;
  certified: boolean;
  approved: boolean;
}) {
  const { pending, run } = useRun();
  if (!certified && !approved) return null;
  return (
    <Button
      size="sm"
      variant={certified ? "ghost" : "outline"}
      disabled={pending}
      onClick={() =>
        run(
          () => setCourierCertified(id, !certified),
          certified ? `Certification de ${name} retirée` : `${name} est certifié`,
        )
      }
    >
      {pending ? <Loader2 className="animate-spin" /> : certified ? <RotateCcw /> : <BadgeCheck />}
      {certified ? "Retirer la certification" : "Certifier"}
    </Button>
  );
}

/**
 * Fiche livreur : GP international (20261217000001). Seul un GP validé porte
 * des colis d'un pays à un autre ; retirer le statut retire ses voyages entre
 * deux pays à venir. Le livreur est prévenu dans les deux cas.
 */
export function CourierInternationalGpToggle({
  id,
  name,
  on,
  approved,
}: {
  id: string;
  name: string;
  on: boolean;
  approved: boolean;
}) {
  const { pending, run } = useRun();
  if (!on && !approved) return null;
  return (
    <Button
      size="sm"
      variant={on ? "ghost" : "outline"}
      disabled={pending}
      onClick={() => {
        if (
          on &&
          !window.confirm(
            `Retirer le statut GP international de ${name} ? Ses voyages entre deux pays à venir ne seront plus proposés aux clients.`,
          )
        )
          return;
        run(
          () => setCourierInternationalGp(id, !on),
          on ? `${name} n'est plus GP international` : `${name} est GP international`,
        );
      }}
    >
      {pending ? <Loader2 className="animate-spin" /> : on ? <RotateCcw /> : <Globe />}
      {on ? "Retirer GP international" : "Valider GP international"}
    </Button>
  );
}

// ---------------------------------------------------------------- expéditeurs
/** Choix du badge d'un client (Bronze, Argent, Or, ou aucun). */
export function SenderBadgeSelect({
  id,
  name,
  badge,
}: {
  id: string;
  name: string;
  badge: SenderBadge | null;
}) {
  const { pending, run } = useRun();
  return (
    <select
      aria-label={`Badge de ${name}`}
      className={`${selectClass} w-auto`}
      disabled={pending}
      value={badge ?? ""}
      onChange={(e) => {
        const next = (e.target.value || null) as SenderBadge | null;
        run(
          () => setSenderBadge(id, next),
          next ? `Badge ${SENDER_BADGE_LABELS[next]} donné à ${name}` : `Badge de ${name} retiré`,
        );
      }}
    >
      <option value="">Aucun badge</option>
      {SENDER_BADGES.map((b) => (
        <option key={b} value={b}>
          {SENDER_BADGE_LABELS[b]}
        </option>
      ))}
    </select>
  );
}

export function SenderActions({
  id,
  name,
  suspended,
}: {
  id: string;
  name: string;
  suspended: boolean;
}) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  if (suspended) {
    return (
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => run(() => setSenderSuspension(id, false, null), `${name} réactivé`)}
      >
        {pending ? <Loader2 className="animate-spin" /> : <RotateCcw />} Réactiver
      </Button>
    );
  }
  return (
    <>
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => setOpen(true)}>
        <Ban /> Suspendre
      </Button>
      <TextDialog
        open={open}
        onOpenChange={setOpen}
        title={`Suspendre ${name} ?`}
        description="L'expéditeur ne pourra plus créer d'envoi. Ses envois en cours continuent."
        label="Motif"
        confirm="Suspendre"
        destructive
        pending={pending}
        onConfirm={(note) =>
          run(() => setSenderSuspension(id, true, note), `${name} suspendu`, () => setOpen(false))
        }
      />
    </>
  );
}

/** Pièce d'identité d'un client : « Vérifiée » ou « Refuser » avec un motif. */
export function SenderIdReview({ id, name }: { id: string; name: string }) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        size="sm"
        disabled={pending}
        onClick={() => run(() => reviewSenderId(id, true, null), `Pièce de ${name} vérifiée`)}
      >
        {pending ? <Loader2 className="animate-spin" /> : <BadgeCheck />} Vérifiée
      </Button>
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => setOpen(true)}>
        <Ban /> Refuser
      </Button>
      <TextDialog
        open={open}
        onOpenChange={setOpen}
        title={`Refuser la pièce de ${name} ?`}
        description="Le client voit le motif dans l'app et ne peut plus envoyer de colis tant qu'il n'a pas envoyé de nouvelles photos."
        label="Motif (ex. photo floue, pièce expirée, selfie absent)"
        confirm="Refuser"
        destructive
        pending={pending}
        onConfirm={(note) =>
          run(() => reviewSenderId(id, false, note), `Pièce de ${name} refusée`, () => setOpen(false))
        }
      />
    </>
  );
}

// ----------------------------------------------------------------- versements
export function PayoutButton({
  courierId,
  name,
  currency = "XOF",
  amount,
  count,
  defaultMethod,
  number,
  ibanHolder = null,
  iban = null,
  early = false,
  delayDays,
}: {
  courierId: string;
  name: string;
  /**
   * Versement anticipé : payer avant la fin du délai réglé (Réglages). Verse
   * TOUT l'argent bloqué du livreur dans cette monnaie, y compris les courses
   * livrées depuis moins longtemps.
   */
  early?: boolean;
  /** Délai réglé, pour l'explication du versement anticipé. */
  delayDays?: number;
  /** Compte bancaire du livreur, pour les virements en euros. */
  ibanHolder?: string | null;
  iban?: string | null;
  /** XOF ou EUR : un versement ne porte que sur une monnaie. */
  currency?: Currency;
  /** FCFA, ou centimes d'euro. */
  amount: number;
  count: number;
  defaultMethod: "wave" | "orange_money" | null;
  number: string | null;
}) {
  const { pending, run } = useRun();
  const methods = PAYOUT_METHODS_BY_CURRENCY[currency];
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<PayoutMethod>(
    defaultMethod && methods.includes(defaultMethod) ? defaultMethod : methods[0],
  );
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [fee, setFee] = useState("");
  const money = formatMoney(amount, currency);

  return (
    <>
      <Button size="sm" variant={early ? "outline" : "default"} onClick={() => setOpen(true)}>
        <Wallet /> {early ? "Verser maintenant" : "Marquer comme versé"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{early ? "Versement anticipé" : "Versement"} à {name}</DialogTitle>
            {early && (
              <p className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-3 text-sm text-orange-700 dark:text-orange-400">
                Vous versez avant la fin du délai{delayDays ? ` de ${delayDays} jour${delayDays > 1 ? "s" : ""}` : ""}.
                Le délai sert à attendre un éventuel problème signalé par le client : une fois versé, cet
                argent ne peut plus lui être remboursé par l&apos;app.
              </p>
            )}
            <DialogDescription>
              Payez d&apos;abord {money} au livreur vous-même
              {currency === "EUR"
                ? " (virement bancaire en euros)"
                : " (Wave Business, Orange Money ou virement)"}
              {number && currency === "XOF" ? ` au ${number}` : ""} pour {count} envoi
              {count > 1 ? "s" : ""} livré{count > 1 ? "s" : ""}, commission Jalofa déjà
              déduite. Puis confirmez-le ici : dans l&apos;app du livreur, cet argent passe
              de « en attente » à « reçu » et il est prévenu. Ce paiement ne passe jamais
              par Bictorys.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {currency === "EUR" && (
              <div className="bg-muted rounded-lg p-3 text-sm">
                {iban ? (
                  <>
                    <p className="text-muted-foreground text-xs">Virer sur le compte de</p>
                    <p className="font-medium">{ibanHolder ?? "—"}</p>
                    <p className="font-mono tracking-wide select-all">{formatIban(iban)}</p>
                  </>
                ) : (
                  <p className="text-destructive">
                    Ce livreur n&apos;a pas encore indiqué son IBAN dans l&apos;app : demandez-le
                    lui avant de faire le virement.
                  </p>
                )}
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="po-method">Moyen utilisé</Label>
              <select
                id="po-method"
                className={selectClass}
                value={method}
                onChange={(e) => setMethod(e.target.value as PayoutMethod)}
              >
                {methods.map((v) => (
                  <option key={v} value={v}>
                    {PAYOUT_METHOD_LABELS[v]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="po-ref">Référence de la transaction (n° Wave, n° de virement…)</Label>
              <Input id="po-ref" value={reference} onChange={(e) => setReference(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="po-note">Note (facultatif)</Label>
              <Input id="po-note" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            {currency === "XOF" && (
              <div className="space-y-1.5">
                <Label htmlFor="po-fee">Frais du transfert payés par Jalofa (FCFA, facultatif)</Label>
                <Input
                  id="po-fee"
                  inputMode="numeric"
                  value={fee}
                  onChange={(e) => setFee(e.target.value.replace(/[^0-9]/g, ""))}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button
              disabled={pending || !reference.trim()}
              onClick={() =>
                run(
                  () =>
                    recordPayout({
                      courierId,
                      currency,
                      method,
                      reference: reference.trim(),
                      note: note.trim() || null,
                      feeFcfa: currency === "XOF" && fee ? Number(fee) : 0,
                      early,
                    }),
                  "Versement confirmé",
                  () => setOpen(false),
                )
              }
            >
              {pending && <Loader2 className="animate-spin" />} Confirmer le versement de {money}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ------------------------------------------------------ remboursement partiel
export function PartialRefundButton({
  deliveryId,
  name,
  phone,
  amount,
  method,
}: {
  deliveryId: string;
  name: string;
  phone: string;
  amount: number;
  method: string;
}) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  const [reference, setReference] = useState("");

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <RotateCcw /> Marquer comme remboursé
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rembourser {name}</DialogTitle>
            <DialogDescription>
              Rendez d&apos;abord {formatPrice(amount)} au client (payé par {method}
              {phone ? `, ${phone}` : ""}) : versement Wave / Orange Money, ou
              remboursement partiel chez Bictorys pour une carte. Puis enregistrez la
              référence ici.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="pr-ref">Référence du remboursement</Label>
            <Input id="pr-ref" value={reference} onChange={(e) => setReference(e.target.value)} />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button
              disabled={pending || !reference.trim()}
              onClick={() =>
                run(
                  () => markPartialRefund({ deliveryId, reference }),
                  "Remboursement enregistré",
                  () => setOpen(false),
                )
              }
            >
              {pending && <Loader2 className="animate-spin" />} Enregistrer {formatPrice(amount)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ------------------------------------------------------------------ incidents
export function OpenIncidentButton({ deliveryId }: { deliveryId: string }) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<IncidentKind>("late");
  const [description, setDescription] = useState("");

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <AlertTriangle /> Signaler un incident
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Signaler un incident</DialogTitle>
            <DialogDescription>
              L&apos;incident reste ouvert dans l&apos;administration jusqu&apos;à ce qu&apos;il
              soit réglé.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="inc-kind">Type</Label>
              <select
                id="inc-kind"
                className={selectClass}
                value={kind}
                onChange={(e) => setKind(e.target.value as IncidentKind)}
              >
                {ADMIN_INCIDENT_KINDS.map((v) => (
                  <option key={v} value={v}>
                    {INCIDENT_KIND_LABELS[v]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="inc-desc">Ce qui s&apos;est passé</Label>
              <Textarea
                id="inc-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button
              disabled={pending || !description.trim()}
              onClick={() =>
                run(
                  () => openIncident({ deliveryId, kind, description }),
                  "Incident enregistré",
                  () => {
                    setOpen(false);
                    setDescription("");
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

export function ResolveIncidentButton({
  incidentId,
  deliveryId,
}: {
  incidentId: string;
  deliveryId: string;
}) {
  const { pending, run } = useRun();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="outline" disabled={pending} onClick={() => setOpen(true)}>
        <CheckCircle2 /> Marquer réglé
      </Button>
      <TextDialog
        open={open}
        onOpenChange={setOpen}
        title="Régler l'incident"
        description="Notez ce qui a été fait (remboursement, geste commercial, avertissement…)."
        label="Résolution"
        confirm="Marquer réglé"
        pending={pending}
        onConfirm={(text) =>
          run(() => resolveIncident(incidentId, text, deliveryId), "Incident réglé", () =>
            setOpen(false),
          )
        }
      />
    </>
  );
}
