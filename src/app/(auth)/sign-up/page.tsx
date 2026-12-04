import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AuthForm } from "@/components/auth/auth-form";
import { Skeleton } from "@/components/ui/skeleton";
import { env, googleConfigured } from "@/lib/env";
import { signupOpen } from "@/lib/signup";

export const metadata: Metadata = { title: "Create account" };

/** Reads env at request time so ALLOW_SIGNUP isn't frozen into the build. */
async function SignUpForm({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const e = env();
  if (!(await signupOpen())) notFound();
  // Someone who picked a paid plan on the landing page goes to Billing after creating the account
  const plan = (await searchParams).plan;
  const next = plan === "pro" || plan === "agency" ? "/billing" : undefined;
  return <AuthForm mode="sign-up" googleEnabled={googleConfigured()} demoEnabled={e.DEMO_MODE} signupAllowed next={next} />;
}

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <Suspense fallback={<Skeleton className="h-[28rem] w-full rounded-xl" />}>
      <SignUpForm searchParams={searchParams} />
    </Suspense>
  );
}
