import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppLogo } from "@/components/app-logo";
import { getSession } from "@/lib/session";

async function RedirectIfSignedIn() {
  if (await getSession()) redirect("/projects");
  return null;
}

/**
 * Sign-in, sign-up, invitations and password resets. On wide screens the product sits beside
 * the form, in the landing page's style; on phones only the form shows.
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="bg-background grid min-h-svh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <section aria-hidden className="bg-muted relative hidden flex-col justify-between overflow-hidden border-r p-10 lg:flex">
        <Link href="/" tabIndex={-1}>
          <AppLogo className="text-lg" />
        </Link>
        <div className="max-w-xl">
          <p className="text-muted-foreground mb-4 text-xs font-medium tracking-[0.18em] uppercase">Search Console · Google Analytics · Merchant Center</p>
          <p className="font-serif text-5xl leading-[0.95] tracking-[-0.01em] xl:text-6xl">
            Search, traffic and your store, on <em className="text-primary">one</em> page.
          </p>
        </div>
        <div className="relative -mr-24 -mb-24 overflow-hidden rounded-tl-xl border shadow-[0_30px_80px_-30px_rgba(17,19,24,0.35)]">
          <Image src="/landing/dashboard.webp" alt="" width={2000} height={1250} sizes="50vw" className="h-auto w-full" priority />
        </div>
      </section>
      <div className="flex flex-col items-center justify-center gap-8 p-4 sm:p-8">
        <Link href="/" className="lg:hidden">
          <AppLogo className="text-lg" />
        </Link>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </main>
  );
}
