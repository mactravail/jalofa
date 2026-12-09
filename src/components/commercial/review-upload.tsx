"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Star } from "lucide-react";
import { toast } from "sonner";
import type { ReviewStatus, Store } from "@/lib/commercial/types";
import { submitStoreReview } from "@/lib/actions/commercial-review";
import { resizeImage } from "@/lib/image";
import { cn } from "@/lib/utils";

/** Avis déjà déposés pour un filleul, par store. */
export type ReviewsByStore = Partial<Record<Store, { status: ReviewStatus; reason?: string }>>;

const STORES: { key: Store; label: string }[] = [
  { key: "google_play", label: "Google Play" },
  { key: "app_store", label: "App Store" },
];

const STATUS_TEXT: Record<ReviewStatus, string> = {
  submitted: "à vérifier",
  verified: "vérifié",
  rejected: "refusé",
};

/**
 * Bouton « Avis Store » d'une carte filleul : le commercial choisit le store
 * et envoie la capture de l'avis laissé par son filleul. Un avis refusé peut
 * être renvoyé ; un avis vérifié ou à vérifier ne change plus.
 */
export function ReviewUpload({ refereeId, name, reviews, isDemo, bonusFcfa }: {
  refereeId: string;
  name: string;
  reviews: ReviewsByStore;
  isDemo: boolean;
  bonusFcfa: number;
}) {
  const open = STORES.filter((s) => !reviews[s.key] || reviews[s.key]!.status === "rejected");
  const [show, setShow] = useState(false);
  const [store, setStore] = useState<Store | null>(open.length === 1 ? open[0].key : null);
  const [file, setFile] = useState<File | null>(null);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const done = STORES.filter((s) => reviews[s.key]);

  function send() {
    if (isDemo) return toast("Données de démonstration : rien n'est envoyé.");
    if (!store) return toast.error("Choisissez le store.");
    if (!file) return toast.error("Ajoutez la capture de l'avis.");
    start(async () => {
      const fd = new FormData();
      fd.set("referee", refereeId);
      fd.set("store", store);
      fd.set("proof", await resizeImage(file));
      const res = await submitStoreReview(fd);
      if (!res.ok) return void toast.error(res.error);
      toast.success(res.message ?? "Capture envoyée.");
      setShow(false);
      setFile(null);
      setStore(null);
      router.refresh();
    });
  }

  return (
    <div className="mt-3 border-t border-[#141414]/[0.08] pt-3">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1 text-[11px] leading-snug text-[#141414]/55">
          {done.length === 0 ? (
            <p>Avis Store : aucun</p>
          ) : (
            done.map((s) => (
              <p key={s.key} className={cn(reviews[s.key]!.status === "rejected" && "text-[#b35300]")}>
                {s.label} : {STATUS_TEXT[reviews[s.key]!.status]}
                {reviews[s.key]!.reason ? ` (${reviews[s.key]!.reason})` : ""}
              </p>
            ))
          )}
        </div>
        {open.length > 0 && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-expanded={show}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 ring-[#141414]/15 hover:bg-[#141414]/5"
          >
            <Star className="size-4" aria-hidden /> Avis Store
          </button>
        )}
      </div>

      {show && (
        <div className="mt-3 rounded-2xl bg-[#f4f1eb] p-3">
          <p className="text-xs text-[#141414]/65">
            {name} a laissé un avis ? Envoyez la capture : {bonusFcfa} F une fois vérifié.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {open.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setStore(s.key)}
                aria-pressed={store === s.key}
                className={cn(
                  "h-10 rounded-full text-xs font-medium ring-1",
                  store === s.key ? "bg-[#141414] text-[#f3eee4] ring-[#141414]" : "bg-white ring-[#141414]/15",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="mt-2 flex h-10 w-full min-w-0 items-center justify-center gap-2 rounded-full bg-white px-3 text-xs font-medium ring-1 ring-[#141414]/15"
          >
            <Camera className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{file ? file.name : "Choisir la capture"}</span>
          </button>
          <button
            type="button"
            onClick={send}
            disabled={pending}
            className="mt-2 h-11 w-full rounded-full bg-[#ff7d00] text-sm font-semibold text-[#141414] disabled:opacity-50"
          >
            {pending ? "Envoi…" : "Envoyer la capture"}
          </button>
        </div>
      )}
    </div>
  );
}
