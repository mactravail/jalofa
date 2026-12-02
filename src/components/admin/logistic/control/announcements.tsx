"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, Send, Trash2 } from "lucide-react";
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
  deleteAnnouncement,
  saveAnnouncement,
  sendBroadcast,
  type AnnouncementInput,
  type BroadcastInput,
} from "@/lib/actions/logistic-control";
import type { Announcement } from "@/lib/logistic/control-data";

const selectClass =
  "border-input bg-background h-9 w-full rounded-md border px-2.5 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** « 2026-11-25T14:30 » (champ datetime-local) ↔ ISO. */
function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

function Counter({ value, max }: { value: string; max: number }) {
  return (
    <span className={value.length > max ? "text-destructive text-xs" : "text-muted-foreground text-xs"}>
      {value.length}/{max}
    </span>
  );
}

// ------------------------------------------------------------------ bandeaux
export function AnnouncementButton({ a }: { a?: Announcement }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [f, setF] = useState(() => ({
    titleFr: a?.title_fr ?? "",
    bodyFr: a?.body_fr ?? "",
    titleIt: a?.title_it ?? "",
    bodyIt: a?.body_it ?? "",
    audience: a?.audience ?? ("all" as AnnouncementInput["audience"]),
    region: a?.region ?? null,
    tone: a?.tone ?? ("info" as AnnouncementInput["tone"]),
    linkUrl: a?.link_url ?? "",
    startsAt: toLocalInput(a?.starts_at ?? null),
    endsAt: toLocalInput(a?.ends_at ?? null),
    active: a?.is_active ?? true,
  }));
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));

  const submit = () =>
    start(async () => {
      const res = await saveAnnouncement({
        id: a?.id ?? null,
        ...f,
        startsAt: fromLocalInput(f.startsAt),
        endsAt: fromLocalInput(f.endsAt),
      });
      if (res.ok) {
        toast.success(a ? "Annonce modifiée." : "Annonce publiée dans l'app.");
        setOpen(false);
        router.refresh();
      } else toast.error(res.error);
    });

  return (
    <>
      {a ? (
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          <Pencil /> Modifier
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)}>
          <Plus /> Nouveau bandeau
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{a ? "Modifier le bandeau" : "Nouveau bandeau dans l'app"}</DialogTitle>
            <DialogDescription>
              Affiché en haut de l&apos;accueil, entre les dates choisies. Chacun peut le fermer sur son téléphone.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Titre (français)</Label>
              <Input value={f.titleFr} onChange={(e) => set("titleFr", e.target.value)} />
              <Counter value={f.titleFr} max={80} />
            </div>
            <div className="space-y-1.5">
              <Label>Titre (italien, facultatif)</Label>
              <Input value={f.titleIt} onChange={(e) => set("titleIt", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Texte (français)</Label>
              <Textarea rows={3} value={f.bodyFr} onChange={(e) => set("bodyFr", e.target.value)} />
              <Counter value={f.bodyFr} max={400} />
            </div>
            <div className="space-y-1.5">
              <Label>Texte (italien, facultatif)</Label>
              <Textarea rows={3} value={f.bodyIt} onChange={(e) => set("bodyIt", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Qui le voit</Label>
              <select
                className={selectClass}
                value={f.audience}
                onChange={(e) => set("audience", e.target.value as AnnouncementInput["audience"])}
              >
                <option value="all">Tout le monde</option>
                <option value="clients">Clients seulement</option>
                <option value="couriers">Livreurs seulement (mode livreur)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Espace des clients</Label>
              <select
                className={selectClass}
                value={f.region ?? ""}
                disabled={f.audience === "couriers"}
                onChange={(e) => set("region", (e.target.value || null) as AnnouncementInput["region"])}
              >
                <option value="">Sénégal et Europe</option>
                <option value="senegal">Espace Sénégal seulement</option>
                <option value="europe">Espace Europe seulement</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Couleur</Label>
              <select
                className={selectClass}
                value={f.tone}
                onChange={(e) => set("tone", e.target.value as AnnouncementInput["tone"])}
              >
                <option value="info">Information (discret)</option>
                <option value="important">Important (orange)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Lien « En savoir plus » (facultatif)</Label>
              <Input placeholder="https://jalofa.com/…" value={f.linkUrl} onChange={(e) => set("linkUrl", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Début (vide = maintenant)</Label>
              <Input type="datetime-local" value={f.startsAt} onChange={(e) => set("startsAt", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Fin (vide = jusqu&apos;à ce que vous l&apos;arrêtiez)</Label>
              <Input type="datetime-local" value={f.endsAt} onChange={(e) => set("endsAt", e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={f.active} onChange={(e) => set("active", e.target.checked)} />
              Bandeau actif
            </label>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button disabled={pending || !f.titleFr.trim() || !f.bodyFr.trim()} onClick={submit}>
              {pending ? <Loader2 className="animate-spin" /> : <Check />} {a ? "Enregistrer" : "Publier"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AnnouncementQuickActions({ a }: { a: Announcement }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, ok: string) =>
    start(async () => {
      const res = await fn();
      if (res.ok) {
        toast.success(ok);
        router.refresh();
      } else toast.error((res as { error: string }).error);
    });
  const base: AnnouncementInput = {
    id: a.id,
    titleFr: a.title_fr,
    bodyFr: a.body_fr,
    titleIt: a.title_it ?? "",
    bodyIt: a.body_it ?? "",
    audience: a.audience,
    region: a.region,
    tone: a.tone,
    linkUrl: a.link_url ?? "",
    startsAt: a.starts_at,
    endsAt: a.ends_at,
    active: a.is_active,
  };
  return (
    <div className="flex flex-wrap gap-1">
      <AnnouncementButton a={a} />
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() =>
          run(
            () => saveAnnouncement({ ...base, active: !a.is_active }),
            a.is_active ? "Bandeau arrêté." : "Bandeau réactivé.",
          )
        }
      >
        {pending && <Loader2 className="animate-spin" />}
        {a.is_active ? "Arrêter" : "Réactiver"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() => {
          if (window.confirm("Supprimer ce bandeau ?")) run(() => deleteAnnouncement(a.id), "Bandeau supprimé.");
        }}
      >
        <Trash2 /> Supprimer
      </Button>
    </div>
  );
}

// ------------------------------------------------------------- notifications
export function BroadcastForm({
  counts,
}: {
  counts: { clients: number; couriers: number; couriersPending: number };
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const empty: BroadcastInput = {
    audience: "clients",
    region: null,
    phone: "",
    titleFr: "",
    bodyFr: "",
    titleIt: "",
    bodyIt: "",
  };
  const [f, setF] = useState<BroadcastInput>(empty);
  const set = <K extends keyof BroadcastInput>(k: K, v: BroadcastInput[K]) => setF((s) => ({ ...s, [k]: v }));

  const who =
    f.audience === "all"
      ? "tous les comptes"
      : f.audience === "clients"
        ? `les clients${f.region === "senegal" ? " de l'espace Sénégal" : f.region === "europe" ? " de l'espace Europe" : ""} (${counts.clients} au total)`
        : f.audience === "couriers"
          ? `les ${counts.couriers} livreurs validés`
          : f.audience === "couriers_pending"
            ? `les ${counts.couriersPending} livreurs en attente de validation`
            : `la personne au ${f.phone || "…"}`;

  const send = () => {
    if (!window.confirm(`Envoyer cette notification à ${who} ? Elle ne peut pas être annulée.`)) return;
    start(async () => {
      const res = await sendBroadcast(f);
      if (res.ok) {
        toast.success(res.message ?? "Notification envoyée.");
        setF(empty);
        router.refresh();
      } else toast.error(res.error);
    });
  };

  return (
    <div className="bg-card space-y-3 rounded-xl border p-4 sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Destinataires</Label>
          <select
            className={selectClass}
            value={f.audience}
            onChange={(e) => set("audience", e.target.value as BroadcastInput["audience"])}
          >
            <option value="clients">Clients</option>
            <option value="couriers">Livreurs validés</option>
            <option value="couriers_pending">Livreurs en attente de validation</option>
            <option value="all">Tout le monde</option>
            <option value="person">Une seule personne (par téléphone)</option>
          </select>
        </div>
        {f.audience === "clients" && (
          <div className="space-y-1.5">
            <Label>Espace</Label>
            <select
              className={selectClass}
              value={f.region ?? ""}
              onChange={(e) => set("region", (e.target.value || null) as BroadcastInput["region"])}
            >
              <option value="">Sénégal et Europe</option>
              <option value="senegal">Espace Sénégal</option>
              <option value="europe">Espace Europe</option>
            </select>
          </div>
        )}
        {f.audience === "person" && (
          <div className="space-y-1.5">
            <Label>Téléphone</Label>
            <Input placeholder="77 123 45 67 ou +39 333…" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
        )}
        <div className="space-y-1.5">
          <Label>Titre (français)</Label>
          <Input value={f.titleFr} onChange={(e) => set("titleFr", e.target.value)} />
          <Counter value={f.titleFr} max={80} />
        </div>
        <div className="space-y-1.5">
          <Label>Titre (italien, facultatif)</Label>
          <Input value={f.titleIt} onChange={(e) => set("titleIt", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Message (français)</Label>
          <Textarea rows={3} value={f.bodyFr} onChange={(e) => set("bodyFr", e.target.value)} />
          <Counter value={f.bodyFr} max={500} />
        </div>
        <div className="space-y-1.5">
          <Label>Message (italien, facultatif)</Label>
          <Textarea rows={3} value={f.bodyIt} onChange={(e) => set("bodyIt", e.target.value)} />
        </div>
      </div>
      <p className="text-muted-foreground text-xs">
        Arrive dans la cloche de l&apos;app et en notification sur le téléphone (même app fermée), dans la langue de chacun.
        Italien vide = le français est envoyé.
      </p>
      <Button disabled={pending || !f.titleFr.trim() || !f.bodyFr.trim()} onClick={send}>
        {pending ? <Loader2 className="animate-spin" /> : <Send />} Envoyer
      </Button>
    </div>
  );
}
