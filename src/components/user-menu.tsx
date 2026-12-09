"use client";

import Link from "@/components/i18n/link";
import {
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

import { signOut } from "@/lib/actions/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ADMIN_ROOT, ADMIN_TITLE } from "@/lib/admin-nav";
import { ROLE_LABELS, type UserRole } from "@/lib/constants";
import { DASHBOARD_ROOT, DASHBOARD_TITLE, type ProRole } from "@/lib/dashboard-nav";
import { useT } from "@/components/i18n/locale-provider";

type Props = {
  fullName: string | null;
  role: UserRole;
  /** Commercial Jalofa Moov actif : lien vers son espace. */
  isCommercial?: boolean;
};

const isPro = (role: UserRole): role is ProRole =>
  // Plus d'espace vendeur : seul le tailleur a un espace pro.
  role === "tailor";

export function UserMenu({ fullName, role, isCommercial }: Props) {
  const t = useT();
  const initials = (fullName ?? "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className="h-9 gap-2 px-1.5 sm:px-2" />}
      >
        <Avatar className="size-7">
          <AvatarFallback className="bg-primary/10 text-primary text-xs">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-28 truncate text-sm sm:inline">
          {fullName ?? t("Mon compte")}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col">
            <span className="truncate text-sm">{fullName ?? t("Mon compte")}</span>
            <span className="text-muted-foreground text-xs font-normal">
              {t(ROLE_LABELS[role])}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href="/compte/parametres" />}>
            <User className="size-4" /> {t("Mon compte")}
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/compte/commandes" />}>
            <Package className="size-4" /> {t("Mes commandes")}
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/compte/inspiration" />}>
            <Sparkles className="size-4" /> {t("Inspiration")}
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/compte/adresses" />}>
            <MapPin className="size-4" /> {t("Mes adresses")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {isCommercial && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<a href="/logistic/commercial" />}>
              <BriefcaseBusiness className="size-4" /> {t("Espace commercial")}
            </DropdownMenuItem>
          </>
        )}
        {isPro(role) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href={DASHBOARD_ROOT[role]} />}>
              <LayoutDashboard className="size-4" /> {t(DASHBOARD_TITLE[role])}
            </DropdownMenuItem>
          </>
        )}
        {role === "admin" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href={ADMIN_ROOT} />}>
              <ShieldCheck className="size-4" /> {t(ADMIN_TITLE)}
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <form action={signOut} className="contents">
          <DropdownMenuItem
            variant="destructive"
            closeOnClick={false}
            nativeButton
            render={<button type="submit" />}
            className="w-full"
          >
            <LogOut className="size-4" /> {t("Se déconnecter")}
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
