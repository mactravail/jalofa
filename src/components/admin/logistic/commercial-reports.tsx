"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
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
import { checkCommercialReport } from "@/lib/actions/commercial-admin";
import type { ReportForAdmin } from "@/lib/commercial/admin-data";
import { monthName, shortDate } from "@/lib/commercial/format";

const STATUS = { submitted: "à vérifier", verified: "vérifiée", rejected: "refusée" } as const;

/**
 * Déclarations des commerciaux (avis obtenus, clients) : ce qu'ils déclarent,
 * leurs captures et ce que la base compte ce mois-là. À vérifier avant de verser.
 */
export function ReportList({ reports, showCommercial }: { reports: ReportForAdmin[]; showCommercial?: boolean }) {
  return (
    <div className="bg-card divide-y rounded-xl border">
      {reports.map((r) => (
        <div key={r.id} className="p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-medium capitalize">
              {monthName(r.month)} {r.month.slice(0, 4)}
              {showCommercial && (
                <Link href={`/admin/logistic/commerciaux/${r.commercial_id}`} className="text-muted-foreground ml-2 text-sm font-normal normal-case hover:underline">
                  {r.commercial_name}
                </Link>
              )}
            </p>
            <p className="text-muted-foreground text-xs">
              envoyée le {shortDate(r.submitted_at)} · {STATUS[r.status]}
              {r.checked_at && r.status !== "submitted" && ` le ${shortDate(r.checked_at)}`}
            </p>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border p-3 text-sm">
              <p className="text-muted-foreground text-xs">Déclaré par le commercial</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {r.reviews} avis · {r.clients} clients
              </p>
              {r.status === "verified" && (
                <p className="text-xs">
                  Retenu : <strong className="tabular-nums">{r.reviews_ok} avis · {r.clients_ok} clients</strong>
                </p>
              )}
              {r.status === "rejected" && r.reject_reason && <p className="text-destructive text-xs">Motif : {r.reject_reason}</p>}
            </div>
            <div className="bg-muted/40 rounded-lg border p-3 text-sm">
              <p className="text-muted-foreground text-xs">Compté par la base ce mois-là</p>
              <p className="mt-1 tabular-nums">
                {r.counted.referees} inscrit{r.counted.referees > 1 ? "s" : ""} avec son code
              </p>
              <p className="tabular-nums">
                {r.counted.reviewsSent} avis déposé{r.counted.reviewsSent > 1 ? "s" : ""} (filleuls), {r.counted.reviewsVerified} vérifié{r.counted.reviewsVerified > 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {r.note && <p className="mt-3 rounded-lg border px-3 py-2 text-sm">« {r.note} »</p>}

          {r.proof_urls.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {r.proof_urls.map((url, i) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element -- URL signée temporaire */}
                  <img src={url} alt={`Capture ${i + 1}`} className="h-28 w-20 rounded-md border object-cover" />
                </a>
              ))}
            </div>
          )}

          {r.status === "submitted" && (
            <div className="mt-3">
              <ReportCheckButtons report={r} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ReportCheckButtons({ report }: { report: ReportForAdmin }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [mode, setMode] = useState<"verify" | "reject" | null>(null);
  const [reviews, setReviews] = useState(String(report.reviews));
  const [clients, setClients] = useState(String(report.clients));
  const [reason, setReason] = useState("");

  function run(fn: () => ReturnType<typeof checkCommercialReport>) {
    start(async () => {
      const res = await fn();
      if (res.ok) {
        toast.success(res.message ?? "Mis à jour.");
        setMode(null);
        router.refresh();
      } else toast.error(res.error);
    });
  }

  const valid = /^\d{1,5}$/.test(reviews) && /^\d{1,5}$/.test(clients);

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={pending} onClick={() => setMode("verify")}>
        <Check /> Vérifier
      </Button>
      <Button size="sm" variant="outline" disabled={pending} onClick={() => setMode("reject")}>
        <X /> Refuser
      </Button>

      <Dialog open={mode !== null} onOpenChange={(o) => !o && setMode(null)}>
        <DialogContent>
          {mode === "verify" ? (
            <>
              <DialogHeader>
                <DialogTitle>Vérifier la déclaration</DialogTitle>
                <DialogDescription>
                  Gardez les chiffres que vous avez pu contrôler. Chaque avis retenu est payé au commercial, sauf les{" "}
                  {report.counted.reviewsVerified} avis de ce mois déjà vérifiés un par un (jamais payés deux fois). Les
                  clients ne sont pas payés : ils rapportent déjà par leurs courses.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor={`rv-${report.id}`}>Avis retenus</Label>
                  <Input id={`rv-${report.id}`} inputMode="numeric" value={reviews} onChange={(e) => setReviews(e.target.value.replace(/\D/g, ""))} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor={`cl-${report.id}`}>Clients retenus</Label>
                  <Input id={`cl-${report.id}`} inputMode="numeric" value={clients} onChange={(e) => setClients(e.target.value.replace(/\D/g, ""))} />
                </div>
              </div>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
                <Button
                  disabled={pending || !valid}
                  onClick={() => run(() => checkCommercialReport(report.id, "verified", { reviews: Number(reviews), clients: Number(clients) }))}
                >
                  {pending && <Loader2 className="animate-spin" />} Vérifiée
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Refuser la déclaration</DialogTitle>
                <DialogDescription>Le motif est montré au commercial. Il pourra corriger et renvoyer.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-1.5">
                <Label htmlFor={`rr-${report.id}`}>Motif</Label>
                <Input
                  id={`rr-${report.id}`}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Avis introuvables sur le store, captures illisibles…"
                  maxLength={200}
                />
              </div>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
                <Button disabled={pending || !reason.trim()} onClick={() => run(() => checkCommercialReport(report.id, "rejected", undefined, reason))}>
                  {pending && <Loader2 className="animate-spin" />} Refuser
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
