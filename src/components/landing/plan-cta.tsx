import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { env } from "@/lib/env";

const CLASS = {
  solid:
    "block rounded-full bg-[var(--l-ink)] px-5 py-3 text-center font-medium text-white transition hover:bg-[var(--l-blue)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--l-blue)] active:scale-[0.98]",
  outline:
    "block rounded-full border border-[var(--l-ink)]/20 px-5 py-3 text-center font-medium transition hover:border-[var(--l-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--l-blue)] active:scale-[0.98]",
  // For the dark Agency card
  light:
    "block rounded-full bg-white px-5 py-3 text-center font-medium text-[var(--l-ink)] transition hover:bg-[var(--l-paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]",
};

/** Read at request time, so turning sign-up on or off doesn't need a rebuild. */
async function Cta({ plan, label, variant }: { plan: "free" | "pro" | "agency"; label: string; variant: keyof typeof CLASS }) {
  await connection();
  const open = env().ALLOW_SIGNUP;
  return (
    <Link href={open ? `/sign-up?plan=${plan}` : "/sign-in"} className={CLASS[variant]}>
      {open ? label : "Sign in"}
    </Link>
  );
}

/** A plan's button: sign up with that plan when sign-up is open, otherwise sign in. */
export function PlanCta(props: { plan: "free" | "pro" | "agency"; label: string; variant: keyof typeof CLASS }) {
  return (
    <Suspense
      fallback={
        <Link href="/sign-in" className={CLASS[props.variant]}>
          Sign in
        </Link>
      }
    >
      <Cta {...props} />
    </Suspense>
  );
}
