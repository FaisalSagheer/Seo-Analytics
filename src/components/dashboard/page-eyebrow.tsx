"use client";

import { usePathname } from "next/navigation";

// The sidebar group each page sits in, shown as a small label above its title
const SEO = new Set(["rankings", "audit", "backlinks"]);
const ANALYTICS = new Set(["performance", "reports", "referrals"]);

function eyebrowFor(pathname: string): string | null {
  if (pathname === "/projects") return "Workspace";
  if (pathname === "/team" || pathname === "/billing") return "Account";
  const m = pathname.match(/^\/projects\/[^/]+(?:\/([^/]+))?/);
  if (!m) return null;
  const section = m[1];
  if (!section) return "Overview";
  if (section === "shopping") return "Merchant Center";
  if (section === "settings") return "Project";
  if (SEO.has(section)) return "SEO tools";
  if (ANALYTICS.has(section)) return "Analytics";
  return null;
}

export function PageEyebrow({ label }: { label?: string }) {
  const pathname = usePathname();
  const text = label ?? eyebrowFor(pathname);
  if (!text) return null;
  return <p className="text-muted-foreground text-[0.7rem] font-medium tracking-[0.16em] uppercase">{text}</p>;
}
