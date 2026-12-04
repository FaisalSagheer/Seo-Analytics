"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signIn } from "next-auth/react";
import { registerUser, signInDemo } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type Props = {
  mode: "sign-in" | "sign-up";
  googleEnabled: boolean;
  demoEnabled: boolean;
  signupAllowed: boolean;
  /** Why the last attempt was refused, from the `error` query parameter */
  error?: string;
  /** A heads-up rather than a failure, e.g. being sent here from a page that needs sign-in */
  warning?: string;
  /** Where to go once signed in, e.g. Billing after choosing a plan on the landing page */
  next?: string;
};

export function AuthForm({ mode, googleEnabled, demoEnabled, signupAllowed, error, warning, next = "/projects" }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const isSignUp = mode === "sign-up";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      if (isSignUp) {
        const created = await registerUser(form);
        if (!created.ok) {
          toast.error(created.error);
          return;
        }
      }
      const res = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
      if (!res || res.error) {
        // NextAuth reports the specific reason in `code`; `error` is only the generic type
        if (res?.code === "rate_limited") toast.error("Too many failed attempts. Wait a few minutes, or reset your password.");
        else if (res?.code === "account_disabled") toast.error("This account has been deactivated. Ask an admin to reactivate it.");
        else toast.error(res?.error === "CredentialsSignin" || !res?.error ? "Wrong email or password." : "Could not sign in. Try again.");
        return;
      }
      toast.success(isSignUp ? "Account created. Welcome!" : "Signed in.");
      // Next keeps this form mounted behind the app, so clear it or the next visitor finds the last person's credentials in it
      setForm({ name: "", email: "", password: "" });
      router.push(next);
      router.refresh();
    });
  }

  function google() {
    startTransition(async () => {
      await signIn("google", { redirectTo: next });
    });
  }

  function demo() {
    startTransition(async () => {
      const res = await signInDemo();
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Signed in to the demo.");
      router.push("/projects");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif text-3xl leading-tight font-normal">{isSignUp ? "Create your account" : "Sign in"}</CardTitle>
        <CardDescription>
          {isSignUp ? "Track rankings, search performance and site health." : "Welcome back. Pick up where you left off."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        {warning && (
          <p role="status" className="text-sm text-warning">
            {warning}
          </p>
        )}
        {demoEnabled && (
          <Button variant="secondary" onClick={demo} disabled={pending}>
            Explore the demo
          </Button>
        )}
        {googleEnabled && (
          <Button variant="outline" onClick={google} disabled={pending}>
            <GoogleIcon data-icon="inline-start" />
            Continue with Google
          </Button>
        )}
        {(demoEnabled || googleEnabled) && <FieldSeparator>or with email</FieldSeparator>}
        <form onSubmit={submit}>
          <FieldGroup>
            {isSignUp && (
              <Field>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  id="name"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Field>
            {!isSignUp && (
              <Link href="/forgot-password" className="text-muted-foreground -mt-2 self-end text-sm underline underline-offset-4">
                Forgot password?
              </Link>
            )}
            <Button type="submit" disabled={pending}>
              {pending && <Spinner data-icon="inline-start" />}
              {isSignUp ? "Create account" : "Sign in"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
      {signupAllowed && (
        <CardFooter className="text-muted-foreground justify-center text-sm">
          {isSignUp ? "Already have an account?" : "New here?"}&nbsp;
          <Link href={isSignUp ? "/sign-in" : "/sign-up"} className="text-foreground underline underline-offset-4">
            {isSignUp ? "Sign in" : "Create an account"}
          </Link>
        </CardFooter>
      )}
    </Card>
  );
}

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path fill="#4285F4" d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h5.9a5.05 5.05 0 0 1-2.2 3.3v2.75h3.55c2.08-1.92 3.25-4.74 3.25-8.08Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.75c-.98.66-2.24 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.12a6.6 6.6 0 0 1 0-4.24V7.04H2.18a11 11 0 0 0 0 9.92l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 2.18 7.04l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}
