import { HeaderForRoute } from "@/components/home-header";
import { UserMenu } from "@/components/user-menu";
import { type UserRole } from "@/lib/constants";
import { getCurrentProfile, isSupabaseConfigured } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

/** Commercial Jalofa Moov actif ? (lien « Espace commercial » du menu). */
async function isCommercial(): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const supabase = (await createClient()) as unknown as {
    rpc: (f: string) => PromiseLike<{ data: unknown; error: unknown }>;
  };
  const { data } = await supabase.rpc("logistic_is_commercial");
  return data === true;
}

export async function SiteHeader() {
  const profile = await getCurrentProfile();
  const commercial = profile ? await isCommercial() : false;

  return (
    <HeaderForRoute
      isAuthenticated={Boolean(profile)}
      isCommercial={commercial}
      userMenu={
        profile ? (
          <UserMenu fullName={profile.full_name} role={profile.role as UserRole} isCommercial={commercial} />
        ) : null
      }
    />
  );
}
