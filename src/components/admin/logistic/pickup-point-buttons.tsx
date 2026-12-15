"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { setPickupPointStatus } from "@/lib/actions/pickup-point-admin";
import type { PickupPointStatus } from "@/lib/logistic/pickup-point-requests";

export function PickupPointButtons({ id, status }: { id: string; status: PickupPointStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const set = (next: PickupPointStatus) =>
    start(async () => {
      const res = await setPickupPointStatus(id, next);
      if (res.ok) router.refresh();
      else toast.error(res.error);
    });

  if (status !== "new")
    return (
      <Button size="sm" variant="outline" disabled={pending} onClick={() => set("new")}>
        Rouvrir
      </Button>
    );
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" disabled={pending} onClick={() => set("rejected")}>
        Refuser
      </Button>
      <Button size="sm" disabled={pending} onClick={() => set("approved")}>
        Accepter
      </Button>
    </div>
  );
}
