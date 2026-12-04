import Image from "next/image";
import Link from "next/link";
import { Instrument_Serif } from "next/font/google";
import { AppLogo } from "@/components/app-logo";
import { Icon } from "@/components/landing/icon";
import { LandingMotion } from "@/components/landing/landing-motion";
import { solar } from "@/components/landing/solar";
import { SplitWords } from "@/components/landing/split-words";
import { PlanCta } from "@/components/landing/plan-cta";
import { PLAN_ORDER, PLANS, planFeatures } from "@/lib/plans";

/*
 * Image provenance: every screenshot in /public/landing was captured from this app's own demo
 * project (generated sample data) with Playwright, and converted to WebP. No stock or third-party media.
 */

const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-serif" });

// Monthly prices as shown on the page (e.g. "$29"). Set in env so they match the Lemon Squeezy products.
const PRICES: Record<"PRO" | "AGENCY", string | undefined> = {
  PRO: process.env.NEXT_PUBLIC_PRICE_PRO || undefined,
  AGENCY: process.env.NEXT_PUBLIC_PRICE_AGENCY || undefined,
};

const SOURCES = [
  { icon: solar("magnifer-linear"), name: "Search Console", text: "Clicks, impressions, queries and average position for every page on your site." },
  { icon: solar("chart-2-linear"), name: "Google Analytics", text: "Organic sessions, engagement and key events from GA4, next to the searches that brought them." },
  { icon: solar("shop-2-linear"), name: "Merchant Center", text: "Products, shipping, promotions and the issues Google flags on them, editable from here." },
];

const STEPS = [
  {
    title: "Connect Google",
    text: "Open a project's settings and connect the Google account that owns its Search Console site and GA4 property. A client can hand over a service account key instead.",
    image: "/landing/connect.webp",
    alt: "Project settings, with the Google Search Console and GA4 connection and the Google properties picker",
  },
  {
    title: "Read it together",
    text: "Performance puts Search Console clicks next to GA4 sessions, by hour, day, week or month, for any country you track.",
    image: "/landing/performance.webp",
    alt: "The Performance page, with clicks, impressions, CTR and organic sessions over time",
  },
  {
    title: "Track what moves",
    text: "Rankings follows the keywords you care about, shows which page ranks for each one, and marks the days it changed.",
    image: "/landing/rankings.webp",
    alt: "The Rankings page, listing tracked keywords with position, change, trend and ranking URL",
  },
];

const TOOLS = [
  {
    group: "SEO tools",
    items: [
      ["Performance", "Search Console and GA4 side by side, from hourly to monthly."],
      ["Rankings", "Tracked keywords, positions and the page that ranks."],
      ["Site audit", "Crawls the site and groups what to fix, with a health score."],
      ["Backlinks", "Compares link exports to show new and lost linking sites."],
      ["Referrals", "Sites and pages that send visitors, and which went quiet."],
    ],
  },
  {
    group: "Merchant Center",
    items: [
      ["Products", "Your catalogue with status, issues and sales metrics."],
      ["Shipping and returns", "Services, rates, regions and return policies."],
      ["Promotions", "Create and end promotions without leaving the app."],
      ["Store quality", "Google's store quality checklist for your account."],
      ["Product Studio", "AI suggestions for titles, descriptions and images, from Google's preview."],
    ],
  },
];

function Shot({ src, alt, priority = false, className = "" }: { src: string; alt: string; priority?: boolean; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-[var(--l-line)] bg-white shadow-[0_30px_80px_-30px_rgba(17,19,24,0.35)] ${className}`}>
      <Image
        src={src}
        alt={alt}
        width={2000}
        height={1250}
        priority={priority}
        sizes="(min-width: 1280px) 1200px, 100vw"
        className="aspect-[16/10] h-auto w-full object-cover object-top"
      />
    </div>
  );
}

export function Landing() {
  return (
    <div
      className={`${serif.variable} min-h-svh bg-[var(--l-paper)] text-[var(--l-ink)] selection:bg-[var(--l-blue)] selection:text-white`}
      style={
        {
          "--l-paper": "#f6f4ee",
          "--l-ink": "#111318",
          "--l-muted": "#5b6070",
          "--l-line": "#dcd8cd",
          "--l-blue": "#2f63d1",
          "--l-orange": "#e4572e",
        } as React.CSSProperties
      }
    >
      <LandingMotion />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--l-line)]/70 bg-[var(--l-paper)]/85 backdrop-blur-sm">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link href="/" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--l-blue)]">
            <AppLogo />
          </Link>
          <ul className="ml-auto hidden items-center gap-6 text-sm text-[var(--l-muted)] md:flex">
            {[
              ["#product", "Product"],
              ["#how", "How it works"],
              ["#teams", "Teams"],
              ["#gemini", "Gemini"],
              ["#pricing", "Pricing"],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="rounded transition-colors hover:text-[var(--l-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--l-blue)]">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <Link
            href="/sign-in"
            className="ml-auto rounded-full bg-[var(--l-ink)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--l-blue)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--l-blue)] active:scale-[0.98] md:ml-0"
          >
            Sign in
          </Link>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
          <p data-hero-fade className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.18em] text-[var(--l-muted)] uppercase">
            <span>Search Console</span>
            <span aria-hidden className="size-1 rounded-full bg-[var(--l-orange)]" />
            <span>Google Analytics</span>
            <span aria-hidden className="size-1 rounded-full bg-[var(--l-orange)]" />
            <span>Merchant Center</span>
          </p>
          <SplitWords
            as="h1"
            group="hero"
            text="Search, traffic and your store, on *one* page."
            className="max-w-4xl font-[family-name:var(--font-serif)] text-[clamp(2.9rem,8vw,6.25rem)] leading-[0.95] tracking-[-0.02em]"
          />
          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <p data-hero-fade className="max-w-xl text-lg leading-relaxed text-[var(--l-muted)]">
              Seo Engine puts Google Search Console, Google Analytics and Google Merchant Center in one workspace. Connect Google once and it keeps rankings, traffic,
              site health and product listings up to date.
            </p>
            <div data-hero-fade className="flex flex-wrap gap-3">
              <Link
                href="/sign-in"
                className="rounded-full bg-[var(--l-blue)] px-6 py-3 font-medium text-white transition hover:bg-[var(--l-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--l-blue)] active:scale-[0.98]"
              >
                Sign in
              </Link>
              <a
                href="#how"
                className="rounded-full border border-[var(--l-ink)]/20 px-6 py-3 font-medium transition hover:border-[var(--l-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--l-blue)] active:scale-[0.98]"
              >
                See how it works
              </a>
            </div>
          </div>
        </section>

        <section aria-label="The Overview page" className="mx-auto max-w-6xl px-4 pt-14 pb-8 sm:px-6 [perspective:1600px]">
          <figure data-hero-shot className="[transform-style:preserve-3d]">
            <div data-tilt className="[transform-style:preserve-3d]">
              <Shot
                src="/landing/dashboard.webp"
                priority
                alt="The Overview page: visibility, average position, top 3, organic clicks, organic sessions and key events, above a chart of clicks and sessions per day"
              />
            </div>
            <figcaption className="mt-3 text-xs text-[var(--l-muted)]">The Overview page, shown with the demo project&apos;s sample data.</figcaption>
          </figure>
        </section>

        {/* Sources */}
        <section id="product" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32">
          <SplitWords
            group="sources"
            text="Three Google tools, read *side by side.*"
            className="max-w-3xl font-[family-name:var(--font-serif)] text-[clamp(2.2rem,5vw,4rem)] leading-[1] tracking-[-0.01em]"
          />
          <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-[var(--l-line)] bg-[var(--l-line)] md:grid-cols-3">
            {SOURCES.map((s) => (
              <li key={s.name} data-reveal className="bg-[var(--l-paper)] p-7 sm:p-8">
                <Icon icon={s.icon} aria-hidden className="size-7 text-[var(--l-blue)]" />
                <h3 className="mt-6 text-lg font-semibold">{s.name}</h3>
                <p className="mt-2 leading-relaxed text-[var(--l-muted)]">{s.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-20 border-y border-[var(--l-line)] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
            <SplitWords
              group="how"
              text="From sign-in to your *first report* in three steps."
              className="max-w-3xl font-[family-name:var(--font-serif)] text-[clamp(2.2rem,5vw,4rem)] leading-[1] tracking-[-0.01em]"
            />
            <div className="mt-16 grid gap-12 lg:gap-16 lg:[html[data-landing-js]_&]:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <ol className="flex flex-col gap-16 lg:gap-0">
                {STEPS.map((s, i) => (
                  <li key={s.title} data-step data-active={i === 0 ? "" : undefined} className="group flex flex-col justify-center lg:[html[data-landing-js]_&]:min-h-[70vh]">
                    <span className="font-[family-name:var(--font-serif)] text-5xl text-[var(--l-line)] transition-colors duration-500 group-data-[active]:text-[var(--l-orange)]">
                      0{i + 1}
                    </span>
                    <h3 className="mt-3 text-2xl font-semibold">{s.title}</h3>
                    <p className="mt-3 max-w-md text-lg leading-relaxed text-[var(--l-muted)]">{s.text}</p>
                    <div className="mt-8 lg:[html[data-landing-js]_&]:hidden">
                      <Shot src={s.image} alt={s.alt} />
                    </div>
                  </li>
                ))}
              </ol>
              <div className="hidden lg:[html[data-landing-js]_&]:block">
                <div className="sticky top-[calc(50vh-14rem)] aspect-[16/10]">
                  {STEPS.map((s, i) => (
                    <div
                      key={s.title}
                      data-step-shot
                      data-active={i === 0 ? "" : undefined}
                      className="absolute inset-0 opacity-0 transition-opacity duration-500 data-[active]:opacity-100"
                    >
                      <Shot src={s.image} alt={s.alt} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tools index */}
        <section id="tools" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32">
          <SplitWords
            group="tools"
            text="Everything an SEO team *checks each week.*"
            className="max-w-3xl font-[family-name:var(--font-serif)] text-[clamp(2.2rem,5vw,4rem)] leading-[1] tracking-[-0.01em]"
          />
          <div className="mt-14 grid gap-12 md:grid-cols-2">
            {TOOLS.map((g) => (
              <div key={g.group} data-reveal>
                <h3 className="text-xs font-medium tracking-[0.18em] text-[var(--l-muted)] uppercase">{g.group}</h3>
                <ul className="mt-4 border-t border-[var(--l-ink)]">
                  {g.items.map(([name, text]) => (
                    <li key={name} className="grid grid-cols-[minmax(0,10rem)_1fr] gap-4 border-b border-[var(--l-line)] py-4">
                      <span className="font-medium">{name}</span>
                      <span className="text-[var(--l-muted)]">{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Teams */}
        <section id="teams" className="scroll-mt-20 bg-[var(--l-ink)] text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <SplitWords
                group="teams"
                text="One account for *every client.*"
                className="font-[family-name:var(--font-serif)] text-[clamp(2.2rem,5vw,4rem)] leading-[1] tracking-[-0.01em] [&_.italic]:text-[#8fb0ff]"
              />
              <p data-reveal className="mt-6 max-w-md text-lg leading-relaxed text-white/70">
                Each client website is its own project, with its own data and settings. Roles decide, page by page, who can create, edit or delete, and client roles
                only see the projects they&apos;ve been added to.
              </p>
            </div>
            <div data-reveal>
              <Shot src="/landing/roles.webp" alt="Creating a role: a table of pages, grouped like the sidebar, with Create, Edit and Delete checkboxes for each" className="border-white/10" />
            </div>
          </div>
        </section>

        {/* Gemini */}
        <section id="gemini" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32">
          <div className="grid gap-10 md:grid-cols-[auto_1fr] md:gap-16">
            <span aria-hidden className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-lg">
              <Icon icon={solar("stars-linear")} className="size-8" />
            </span>
            <div>
              <SplitWords
                group="gemini"
                text="Ask Gemini about *the page you're on.*"
                className="max-w-4xl font-[family-name:var(--font-serif)] text-[clamp(2.2rem,5vw,4rem)] leading-[1] tracking-[-0.01em]"
              />
              <p data-reveal className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--l-muted)]">
                A button on every project page asks Gemini for suggestions about that page. Gemini reads the project&apos;s last 28 days of clicks, sessions and ranking
                changes, then suggests what to change. It runs on the Gemini API key you add to the project, and its answers are suggestions to check before you act.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-20 border-t border-[var(--l-line)] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
            <SplitWords
              group="pricing"
              text="Start free, *upgrade as you grow.*"
              className="max-w-3xl font-[family-name:var(--font-serif)] text-[clamp(2.2rem,5vw,4rem)] leading-[1] tracking-[-0.01em]"
            />
            <p data-reveal className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--l-muted)]">
              Every plan reads Search Console and Google Analytics and includes the Gemini assistant. Upgrade, change or cancel any time; nothing is deleted when you do.
            </p>
            <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-[var(--l-line)] bg-[var(--l-line)] md:grid-cols-3">
              {PLAN_ORDER.map((key) => {
                const featured = key === "AGENCY";
                const price = key === "FREE" ? "Free" : PRICES[key];
                return (
                  <li key={key} data-reveal className={`flex flex-col p-7 sm:p-8 ${featured ? "bg-[var(--l-ink)] text-white" : "bg-[var(--l-paper)]"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-semibold">{PLANS[key].label}</h3>
                      {featured && <span className="rounded-full bg-[var(--l-orange)] px-2.5 py-0.5 text-xs font-medium">For agencies</span>}
                    </div>
                    <p className={`mt-1 text-sm ${featured ? "text-white/60" : "text-[var(--l-muted)]"}`}>{PLANS[key].tagline}</p>
                    <p className="mt-6 font-[family-name:var(--font-serif)] text-4xl">
                      {price ?? "See plans"}
                      {price && key !== "FREE" && <span className={`font-sans text-base ${featured ? "text-white/60" : "text-[var(--l-muted)]"}`}> / month</span>}
                    </p>
                    <ul className={`mt-6 flex flex-1 flex-col gap-2.5 text-sm ${featured ? "text-white/80" : ""}`}>
                      {planFeatures(key).map((f) => (
                        <li key={f} className="flex gap-2">
                          <Icon icon={solar("check-circle-linear")} aria-hidden className={`mt-0.5 size-4 shrink-0 ${featured ? "text-[#8fb0ff]" : "text-[var(--l-blue)]"}`} />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8">
                      <PlanCta plan={key.toLowerCase() as "free" | "pro" | "agency"} label={key === "FREE" ? "Start free" : `Choose ${PLANS[key].label}`} variant={featured ? "light" : key === "PRO" ? "solid" : "outline"} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-sm text-[var(--l-muted)]">Prices in US dollars. Payments, tax and invoices are handled by Lemon Squeezy.</p>
          </div>
        </section>

        {/* Final call to action */}
        <section className="px-4 pb-24 sm:px-6">
          <div className="mx-auto max-w-6xl rounded-3xl bg-[var(--l-blue)] px-6 py-16 text-white sm:px-12 sm:py-20">
            <SplitWords
              group="cta"
              text="Bring your Google data under one roof."
              className="max-w-3xl font-[family-name:var(--font-serif)] text-[clamp(2.2rem,5vw,4.25rem)] leading-[1] tracking-[-0.01em]"
            />
            <div data-reveal className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/sign-in"
                className="rounded-full bg-white px-6 py-3 font-medium text-[var(--l-ink)] transition hover:bg-[var(--l-paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"
              >
                Sign in
              </Link>
              <a
                href="#product"
                className="rounded-full border border-white/40 px-6 py-3 font-medium transition hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"
              >
                What&apos;s inside
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--l-line)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-[var(--l-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <AppLogo className="text-[var(--l-ink)]" />
          <p>Screenshots show the demo project&apos;s sample data.</p>
          <Link href="/sign-in" className="rounded hover:text-[var(--l-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--l-blue)]">
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
