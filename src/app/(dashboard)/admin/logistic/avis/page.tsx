import Link from "next/link";
import { Star } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, FilterTabs, formatDateTime } from "@/components/admin/logistic/parts";
import { DeleteReviewButton } from "@/components/admin/logistic/control/moderation";
import { listReviews } from "@/lib/logistic/control-data";

export default async function LogisticReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ filtre?: string }>;
}) {
  const { filtre } = await searchParams;
  const all = await listReviews();
  const current = filtre === "mauvais" || filtre === "commentaires" ? filtre : undefined;
  const list = all.filter((r) =>
    current === "mauvais" ? r.stars <= 2 : current === "commentaires" ? !!r.comment : true,
  );
  const avg = all.length ? all.reduce((s, r) => s + r.stars, 0) / all.length : 0;

  return (
    <AdminPage
      title="Avis des clients"
      subtitle={
        all.length
          ? `${all.length} avis · moyenne ${avg.toFixed(1).replace(".", ",")} / 5. Supprimez un avis insultant ou faux : il disparaît de l'app.`
          : "Les notes laissées par les clients après une livraison."
      }
    >
      <FilterTabs
        base="/admin/logistic/avis"
        param="filtre"
        current={current}
        options={[
          { value: undefined, label: "Tous", count: all.length },
          { value: "mauvais", label: "1 ou 2 étoiles", count: all.filter((r) => r.stars <= 2).length },
          { value: "commentaires", label: "Avec commentaire", count: all.filter((r) => !!r.comment).length },
        ]}
      />
      {list.length === 0 ? (
        <EmptyState>Aucun avis.</EmptyState>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {list.map((r) => (
            <div key={r.id} className="flex flex-wrap items-start gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 text-sm">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={i < r.stars ? "size-4 fill-amber-400 text-amber-400" : "text-muted-foreground/40 size-4"}
                    />
                  ))}
                  <span className="text-muted-foreground ml-2 text-xs">
                    {r.author_name} → {r.courier ? (
                      <Link href={`/admin/logistic/livreurs/${r.courier.id}`} className="hover:underline">
                        {r.courier.full_name}
                      </Link>
                    ) : (
                      "livreur supprimé"
                    )}{" "}
                    · {formatDateTime(r.created_at)}
                  </span>
                </p>
                {r.comment && <p className="mt-1 text-sm whitespace-pre-line">{r.comment}</p>}
                <Link
                  href={`/admin/logistic/envois/${r.delivery_id}`}
                  className="text-muted-foreground mt-1 inline-block text-xs hover:underline"
                >
                  Voir l&apos;envoi
                </Link>
              </div>
              <DeleteReviewButton id={r.id} />
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
