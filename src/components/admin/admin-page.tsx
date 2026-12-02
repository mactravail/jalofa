import { DemoBanner } from "@/components/demo-banner";
import { AdminPageIcon } from "@/components/admin/admin-page-icon";

/**
 * L'ossature commune des pages d'administration : titre (avec l'icône et la
 * couleur de sa rubrique du menu), sous-titre, contenu.
 */
export function AdminPage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl">
      <DemoBanner />
      <div className="flex items-start gap-4">
        <AdminPageIcon />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}
