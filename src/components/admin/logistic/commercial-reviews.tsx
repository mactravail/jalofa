import { ReviewCheckButtons } from "@/components/admin/logistic/commercials";
import type { ReviewToCheck } from "@/lib/commercial/admin-data";
import { shortDate } from "@/lib/commercial/format";

// Avis Store déposés par les commerciaux, avec la capture (URL signée 10 min).
export function ReviewList({ reviews, showCommercial }: { reviews: ReviewToCheck[]; showCommercial?: boolean }) {
  return (
    <div className="bg-card divide-y rounded-xl border">
      {reviews.map((r) => (
        <div key={r.id} className="flex flex-wrap items-start gap-4 p-4">
          {r.proof_url ? (
            <a href={r.proof_url} target="_blank" rel="noopener noreferrer" className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element -- URL signée temporaire */}
              <img src={r.proof_url} alt="Capture de l'avis" className="h-28 w-20 rounded-md border object-cover" />
            </a>
          ) : (
            <div className="bg-muted text-muted-foreground grid h-28 w-20 shrink-0 place-items-center rounded-md text-xs">sans image</div>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {r.referee_name}
              <span className="text-muted-foreground ml-2 text-xs font-normal">{r.referee_phone}</span>
            </p>
            <p className="text-muted-foreground text-sm">
              Avis {r.store === "google_play" ? "Google Play" : "App Store"} · déposé le {shortDate(r.submitted_at)}
              {showCommercial && ` · par ${r.commercial_name}`}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Vérifiez que l&apos;avis est bien publié sur le store, puis validez : le bonus d&apos;avis pour le commercial (rien si sa déclaration de ce mois est déjà vérifiée : l&apos;avis y est compté).</p>
            <div className="mt-3">
              <ReviewCheckButtons id={r.id} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
