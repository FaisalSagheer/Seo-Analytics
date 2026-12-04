"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { choosePlan, openBillingPortal } from "@/lib/actions/billing";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/** Upgrade to a plan: opens Lemon Squeezy's checkout, or changes the existing subscription. */
export function ChoosePlanButton({ plan, label, disabled }: { plan: "PRO" | "AGENCY"; label: string; disabled?: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      className="w-full"
      disabled={disabled || pending}
      onClick={() =>
        startTransition(async () => {
          const res = await choosePlan(plan);
          if (!res.ok) return void toast.error(res.error);
          if (res.data.url) return void window.location.assign(res.data.url);
          toast.success("Plan change sent. It shows here once Lemon Squeezy confirms it, usually within a minute.");
          router.refresh();
        })
      }
    >
      {pending && <Spinner data-icon="inline-start" />}
      {label}
    </Button>
  );
}

/** Card, invoices, cancel and resume all happen in Lemon Squeezy's customer portal. */
export function ManageSubscriptionButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await openBillingPortal();
          if (!res.ok) return void toast.error(res.error);
          window.location.assign(res.data.url);
        })
      }
    >
      {pending && <Spinner data-icon="inline-start" />}
      Manage subscription
    </Button>
  );
}
