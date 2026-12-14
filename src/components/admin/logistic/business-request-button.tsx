"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { setBusinessRequestStatus } from "@/lib/actions/business-request-admin";

export function BusinessRequestButton({ id, status }: { id: string; status: "new" | "done" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = status === "new" ? "done" : "new";
  return (
    <Button
      size="sm"
      variant={status === "new" ? "default" : "outline"}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await setBusinessRequestStatus(id, next);
          if (res.ok) router.refresh();
          else toast.error(res.error);
        })
      }
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : status === "new" ? <Check className="size-4" /> : <RotateCcw className="size-4" />}
      {status === "new" ? "Traitée" : "Rouvrir"}
    </Button>
  );
}
