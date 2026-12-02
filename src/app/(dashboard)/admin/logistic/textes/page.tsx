import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { EmptyState, formatDateTime } from "@/components/admin/logistic/parts";
import { CONTENT_PAGES, listContentPages } from "@/lib/logistic/control-data";

export default async function LogisticTextsPage() {
  const pages = await listContentPages();
  const groups = [...new Set(Object.values(CONTENT_PAGES).map((p) => p.group))];

  return (
    <AdminPage
      title="Textes de l'app"
      subtitle="Questions fréquentes, objets interdits, conditions et confidentialité, en français et en italien. Modifiés ici, ils changent dans l'app sans la republier."
    >
      {pages.length === 0 ? (
        <EmptyState>Aucun texte. Appliquez la migration 20261125000003_admin_control_center.sql.</EmptyState>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g}>
              <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <span aria-hidden className="h-4 w-1 rounded-full bg-fuchsia-500" />
                {g}
              </h2>
              <div className="bg-card divide-y rounded-xl border">
                {pages
                  .filter((p) => CONTENT_PAGES[p.key].group === g)
                  .map((p) => {
                    const modified = JSON.stringify(p.sections) !== JSON.stringify(p.default_sections);
                    return (
                      <Link
                        key={p.key}
                        href={`/admin/logistic/textes/${p.key}`}
                        className="hover:bg-muted/50 flex items-center gap-3 p-4 transition-colors"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400">
                          <FileText className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">{CONTENT_PAGES[p.key].label}</p>
                          <p className="text-muted-foreground text-xs">
                            {p.sections.length} section{p.sections.length > 1 ? "s" : ""} ·{" "}
                            {modified ? (
                              <span className="font-medium text-fuchsia-600 dark:text-fuchsia-400">
                                modifié le {formatDateTime(p.updated_at)}
                              </span>
                            ) : (
                              "texte d'origine"
                            )}
                          </p>
                        </div>
                        <ChevronRight className="text-muted-foreground size-4" />
                      </Link>
                    );
                  })}
              </div>
            </section>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
