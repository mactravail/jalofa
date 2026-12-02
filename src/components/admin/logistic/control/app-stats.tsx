"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { refreshAppStats } from "@/lib/actions/logistic-control";

/** Relance la vérification des désinstallations et l'import Google Play. */
export function RefreshAppStatsButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await refreshAppStats();
          if (res.ok) {
            toast.success(res.message ?? "Actualisation lancée.");
            setTimeout(() => router.refresh(), 15_000);
          } else toast.error(res.error);
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" /> : <RefreshCw />} Actualiser
    </Button>
  );
}
