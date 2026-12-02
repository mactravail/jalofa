"use client";

import { usePathname } from "@/lib/i18n/navigation";
import { findActiveNav } from "@/lib/admin-nav";
import { TONES } from "@/components/admin/tones";
import { cn } from "@/lib/utils";

/** L'icône de la page ouverte, dans la couleur de sa rubrique du menu. */
export function AdminPageIcon() {
  const hit = findActiveNav(usePathname());
  if (!hit) return null;
  const Icon = hit.item.icon;
  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-xl border",
        TONES[hit.group.tone].tile,
        TONES[hit.group.tone].border,
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}
