import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AdminPage } from "@/components/admin/admin-page";
import { ContentEditor } from "@/components/admin/logistic/control/content-editor";
import { CONTENT_PAGES, getContentPage, isContentKey } from "@/lib/logistic/control-data";

export default async function LogisticTextEditPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!isContentKey(key)) notFound();
  const page = await getContentPage(key);
  if (!page) notFound();

  return (
    <AdminPage
      title={CONTENT_PAGES[key].label}
      subtitle="Chaque section = un titre et son texte. L'app et le site montrent la version italienne ou anglaise selon la langue."
    >
      <Link
        href="/admin/logistic/textes"
        className="text-muted-foreground hover:text-foreground -mt-2 mb-4 inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" /> Textes de l&apos;app
      </Link>
      <ContentEditor
        key={page.updated_at}
        pageKey={key}
        initial={page.sections.map((s) => ({
          title_fr: s.title_fr ?? "",
          body_fr: s.body_fr ?? "",
          title_it: s.title_it ?? "",
          body_it: s.body_it ?? "",
          title_en: s.title_en ?? "",
          body_en: s.body_en ?? "",
        }))}
      />
    </AdminPage>
  );
}
