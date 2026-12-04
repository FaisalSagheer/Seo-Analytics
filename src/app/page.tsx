import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Landing } from "@/components/landing/landing";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: { absolute: "Seo Engine · Search Console, Analytics and Merchant Center in one place" },
  description: "Seo Engine puts Google Search Console, Google Analytics and Google Merchant Center in one workspace, with a Gemini assistant on every page.",
};

// Signed-in people go straight to their projects; everyone else sees the landing page
async function SignedInRedirect() {
  if (await getSession()) redirect("/projects");
  return null;
}

export default function Home() {
  return (
    <>
      <Suspense fallback={null}>
        <SignedInRedirect />
      </Suspense>
      <Landing />
    </>
  );
}
