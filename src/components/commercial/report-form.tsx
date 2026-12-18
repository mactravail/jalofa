"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, X } from "lucide-react";
import { toast } from "sonner";
import type { CommercialReport, ReviewStatus } from "@/lib/commercial/types";
import { submitCommercialReport, uploadReportProof } from "@/lib/actions/commercial-report";
import { monthName, shortDate } from "@/lib/commercial/format";
import { resizeImage } from "@/lib/image";
import { cn } from "@/lib/utils";
import { Card, Title } from "./ui";

const MAX_FILES = 5;

const STATUS: Record<ReviewStatus, { label: string; className: string }> = {
  submitted: { label: "À vérifier", className: "bg-[#ff7d00]/12 text-[#b35300]" },
  verified: { label: "Vérifiée", className: "bg-[#141414] text-[#f3eee4]" },
  rejected: { label: "Refusée", className: "bg-[#141414]/[0.06] text-[#b35300]" },
};

/** « 2026-12 » → « 2026-11 ». */
function previousMonth(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

/**
 * Déclaration du mois (onglet Versements) : le commercial envoie le nombre
 * d'avis Store obtenus et de clients, avec des captures s'il en a. Jalofa la
 * vérifie avant de verser ; modifiable tant qu'elle n'est pas vérifiée.
 */
export function ReportForm({ reports, nowMonth, isDemo, reviewBonusFcfa }: { reports: CommercialReport[]; nowMonth: string; isDemo: boolean; reviewBonusFcfa: number }) {
  const months = [nowMonth, previousMonth(nowMonth)];
  const byMonth = new Map(reports.map((r) => [r.month, r]));
  const [month, setMonth] = useState(months[0]);
  const current = byMonth.get(month);

  return (
    <section>
      <Title>Ma déclaration</Title>
      <Card className="p-4 sm:p-5">
        <p className="text-sm text-[#141414]/65">
          Envoyez le nombre d&apos;avis que vous avez obtenus et le nombre de clients que vous avez. Jalofa vérifie avant de vous payer :
          chaque avis retenu rapporte {reviewBonusFcfa} F (sauf ceux déjà envoyés un par un avec leur capture).
        </p>

        <div role="tablist" aria-label="Mois" className="mt-4 grid grid-cols-2 gap-2">
          {months.map((m) => {
            const r = byMonth.get(m);
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={m === month}
                onClick={() => setMonth(m)}
                className={cn(
                  "flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium capitalize ring-1",
                  m === month ? "bg-[#141414] text-[#f3eee4] ring-[#141414]" : "bg-white ring-[#141414]/15",
                )}
              >
                <span className="truncate">{monthName(m)}</span>
                {r && <span className={cn("size-1.5 shrink-0 rounded-full", r.status === "verified" ? "bg-[#ff7d00]" : "bg-current opacity-50")} aria-hidden />}
              </button>
            );
          })}
        </div>

        {current?.status === "verified" ? (
          <div className="mt-4 rounded-2xl bg-[#f4f1eb] p-3 text-sm">
            <p className="font-medium">Vérifiée le {shortDate(current.checkedAt ?? current.submittedAt)}</p>
            <p className="mt-1 text-[#141414]/65">
              Retenu par Jalofa : {current.reviewsOk ?? current.reviews} avis · {current.clientsOk ?? current.clients} clients
              <span className="text-[#141414]/45"> (déclaré : {current.reviews} avis · {current.clients} clients)</span>
            </p>
          </div>
        ) : (
          // key : le formulaire repart des chiffres du mois choisi.
          <ReportFields key={`${month}-${current?.submittedAt ?? "new"}`} month={month} current={current} isDemo={isDemo} />
        )}
      </Card>

      {reports.length > 0 && (
        <ol className="mt-3 space-y-2">
          {reports.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-[#141414]/[0.06]">
              <div className="min-w-0">
                <p className="font-medium capitalize">{monthName(r.month)} {r.month.slice(0, 4)}</p>
                <p className="truncate text-xs text-[#141414]/55">
                  {r.status === "verified"
                    ? `${r.reviewsOk ?? r.reviews} avis · ${r.clientsOk ?? r.clients} clients retenus`
                    : `${r.reviews} avis · ${r.clients} clients déclarés`}
                  {r.status === "rejected" && r.rejectReason ? ` · ${r.rejectReason}` : ""}
                </p>
              </div>
              <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold", STATUS[r.status].className)}>
                {STATUS[r.status].label}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function ReportFields({ month, current, isDemo }: { month: string; current?: CommercialReport; isDemo: boolean }) {
  const [reviews, setReviews] = useState(current ? String(current.reviews) : "");
  const [clients, setClients] = useState(current ? String(current.clients) : "");
  const [note, setNote] = useState(current?.note ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files, ...Array.from(list)].slice(0, MAX_FILES);
    if (files.length + list.length > MAX_FILES) toast(`${MAX_FILES} captures au plus.`);
    setFiles(next);
  }

  function send() {
    if (isDemo) return toast("Données de démonstration : rien n'est envoyé.");
    if (!/^\d+$/.test(reviews) || !/^\d+$/.test(clients)) return toast.error("Indiquez le nombre d'avis et de clients (0 si aucun).");
    if (Number(reviews) === 0 && Number(clients) === 0) return toast.error("Indiquez au moins un avis ou un client.");
    start(async () => {
      const proofPaths: string[] = [];
      for (const f of files) {
        const fd = new FormData();
        fd.set("proof", await resizeImage(f));
        const up = await uploadReportProof(fd);
        if (!up.ok) return void toast.error(up.error);
        proofPaths.push(up.path);
      }
      const res = await submitCommercialReport({ month, reviews, clients, note, proofPaths });
      if (!res.ok) return void toast.error(res.error);
      toast.success(res.message ?? "Déclaration envoyée.");
      setFiles([]);
      router.refresh();
    });
  }

  const numberField =
    "h-12 w-full rounded-2xl bg-white px-4 text-lg font-semibold tabular-nums ring-1 ring-[#141414]/15 outline-none focus:ring-2 focus:ring-[#141414]";

  return (
    <div className="mt-4">
      {current?.status === "rejected" && (
        <p className="mb-3 rounded-2xl bg-[#ff7d00]/12 px-3 py-2 text-xs text-[#b35300]">
          Refusée{current.rejectReason ? ` : ${current.rejectReason}` : ""}. Corrigez et renvoyez.
        </p>
      )}
      {current?.status === "submitted" && (
        <p className="mb-3 rounded-2xl bg-[#f4f1eb] px-3 py-2 text-xs text-[#141414]/65">
          Envoyée le {shortDate(current.submittedAt)}, en cours de vérification. Vous pouvez encore la corriger.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1.5 text-xs text-[#141414]/65">
          Avis obtenus
          <input inputMode="numeric" pattern="[0-9]*" maxLength={5} value={reviews} onChange={(e) => setReviews(e.target.value.replace(/\D/g, ""))} placeholder="0" className={numberField} />
        </label>
        <label className="grid gap-1.5 text-xs text-[#141414]/65">
          Clients
          <input inputMode="numeric" pattern="[0-9]*" maxLength={5} value={clients} onChange={(e) => setClients(e.target.value.replace(/\D/g, ""))} placeholder="0" className={numberField} />
        </label>
      </div>

      <label className="mt-3 grid gap-1.5 text-xs text-[#141414]/65">
        Un mot pour Jalofa (facultatif)
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
          rows={2}
          placeholder="Où et comment vous les avez obtenus"
          className="w-full resize-none rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-[#141414]/15 outline-none focus:ring-2 focus:ring-[#141414]"
        />
      </label>

      <input ref={input} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={files.length >= MAX_FILES}
        className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-3 text-sm font-medium ring-1 ring-[#141414]/15 disabled:opacity-50"
      >
        <Camera className="size-4 shrink-0" aria-hidden />
        Ajouter des captures ({files.length}/{MAX_FILES})
      </button>
      {files.length > 0 && (
        <ul className="mt-2 space-y-1">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-xl bg-[#f4f1eb] px-3 py-1.5 text-xs">
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Retirer ${f.name}`} className="-m-1 p-1">
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {current && current.proofCount > 0 && files.length === 0 && (
        <p className="mt-2 text-[11px] text-[#141414]/45">
          {current.proofCount} capture{current.proofCount > 1 ? "s" : ""} déjà envoyée{current.proofCount > 1 ? "s" : ""} : gardée{current.proofCount > 1 ? "s" : ""} si vous n&apos;en ajoutez pas.
        </p>
      )}

      <button
        type="button"
        onClick={send}
        disabled={pending}
        className="mt-4 h-12 w-full rounded-full bg-[#ff7d00] text-sm font-semibold text-[#141414] disabled:opacity-50"
      >
        {pending ? "Envoi…" : current ? "Envoyer la correction" : "Envoyer ma déclaration"}
      </button>
    </div>
  );
}
