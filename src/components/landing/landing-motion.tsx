"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * All landing-page motion in one place: Lenis smooth scrolling wired to GSAP ScrollTrigger, the hero
 * intro, word-by-word headings, the "How it works" image swap and the hero screenshot's pointer tilt.
 * With reduced motion it does nothing, so the page stays in its finished, static state.
 */
/** How it works: the sticky screenshot shows the step in the middle of the screen. It runs with reduced motion too, as an instant swap. */
function watchSteps() {
  const shots = gsap.utils.toArray<HTMLElement>("[data-step-shot]");
  const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
  return steps.map((step, i) =>
    ScrollTrigger.create({
      trigger: step,
      start: "top center",
      end: "bottom center",
      onToggle: (self) => {
        if (!self.isActive) return;
        shots.forEach((s, k) => s.toggleAttribute("data-active", k === i));
        steps.forEach((s, k) => s.toggleAttribute("data-active", k === i));
      },
    }),
  );
}

export function LandingMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // Tells the CSS that the sticky "How it works" screenshot can swap; without it each step shows its own image
    document.documentElement.toggleAttribute("data-landing-js", true);
    const stepTriggers = watchSteps();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        stepTriggers.forEach((t) => t.kill());
        document.documentElement.removeAttribute("data-landing-js");
      };
    }

    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // In-page links scroll through Lenis, so the smooth scroll and ScrollTrigger stay in step
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || a.getAttribute("href") === "#") return;
      const target = document.querySelector(a.getAttribute("href")!);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -72 });
      history.replaceState(null, "", a.getAttribute("href"));
    };
    document.addEventListener("click", onAnchor);

    const ctx = gsap.context(() => {
      // Hero: the headline rises word by word, then the copy, buttons and screenshot follow
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from('[data-split="hero"] [data-word]', { yPercent: 110, duration: 0.9, stagger: 0.06 })
        .from("[data-hero-fade]", { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 }, "-=0.5")
        .from("[data-hero-shot]", { y: 80, opacity: 0, rotateX: 12, duration: 1.2, ease: "power4.out" }, "-=0.5");

      // Section headings and their supporting copy reveal once as they come into view
      gsap.utils.toArray<HTMLElement>("[data-split]:not([data-split='hero'])").forEach((el) => {
        gsap.from(el.querySelectorAll("[data-word]"), {
          yPercent: 110,
          duration: 0.8,
          stagger: 0.04,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, { y: 28, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });

    });

    // Pointer tilt on the hero screenshot, only for a mouse or trackpad. It always settles back flat.
    const tilt = document.querySelector<HTMLElement>("[data-tilt]");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let cleanupTilt = () => {};
    if (tilt && fine) {
      const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.6, ease: "power3.out" });
      let frame = 0;
      const onMove = (e: PointerEvent) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const r = tilt.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          ry(Math.max(-1, Math.min(1, x)) * 5);
          rx(Math.max(-1, Math.min(1, y)) * -4);
        });
      };
      const reset = () => {
        rx(0);
        ry(0);
      };
      const onVisibility = () => document.hidden && reset();
      tilt.addEventListener("pointermove", onMove);
      tilt.addEventListener("pointerleave", reset);
      window.addEventListener("blur", reset);
      document.addEventListener("visibilitychange", onVisibility);
      cleanupTilt = () => {
        cancelAnimationFrame(frame);
        tilt.removeEventListener("pointermove", onMove);
        tilt.removeEventListener("pointerleave", reset);
        window.removeEventListener("blur", reset);
        document.removeEventListener("visibilitychange", onVisibility);
      };
    }

    // Measurements change once fonts and images arrive
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener("load", refresh);

    return () => {
      stepTriggers.forEach((t) => t.kill());
      document.documentElement.removeAttribute("data-landing-js");
      cleanupTilt();
      window.removeEventListener("load", refresh);
      document.removeEventListener("click", onAnchor);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
