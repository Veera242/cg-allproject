"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Scroll-triggered entrance animations for text and cards.
// Elements are found by selector (no markup changes needed) and get:
//   .rv + a variant class  -> hidden "before" state
//   .rv-in                  -> animated into place when scrolled into view
const GROUPS = [
  { sel: ".projects-eyebrow, .luxury-eyebrow, .luxury-footer-eyebrow", variant: "rv-eyebrow" },
  { sel: "main h2, .projects-head h2, .section-title, .luxury-footer-title, .faq-header h2", variant: "rv-title" },
  { sel: ".faq-subtitle, .luxury-footer-contacts, .projects-bar", variant: "rv-up" },
  { sel: ".project-card", variant: "rv-card", stagger: 3 },
  { sel: ".stat-column", variant: "rv-up", stagger: 4 },
  { sel: ".testimonial-slide", variant: "rv-up", stagger: 3 },
  { sel: ".faq-card", variant: "rv-up", stagger: 1 },
  { sel: ".map-card-wrapper, .luxury-enquiry-card, .stats-luxury-card", variant: "rv-up" },
];

const VARIANTS = [...new Set(GROUPS.map((g) => g.variant))];

const SKIP = ".enquiry-modal-backdrop, .project-modal-backdrop, .modal-backdrop, header";

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const watched = new WeakSet(); // per-run, so a re-run (StrictMode/route change) re-observes
    const pending = new Set();

    const reveal = (el) => {
      if (!pending.has(el)) return;
      pending.delete(el);
      io.unobserve(el);
      el.classList.add("rv-in");
      // after the entrance, remove our classes so the element's own
      // hover/transition styles take over again
      setTimeout(() => {
        el.classList.remove("rv", "rv-in", ...VARIANTS);
        el.style.transitionDelay = "";
        el.dataset.rvDone = "1";
      }, 1600);
    };

    // Start the entrance a little BEFORE the element reaches the screen
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && reveal(e.target)),
      { rootMargin: "0px 0px 12% 0px", threshold: 0 }
    );

    // Safety net: IntersectionObserver can miss elements during fast/smooth
    // scrolls or anchor jumps. Anything that has reached the viewport — or
    // that we've already scrolled past — is shown, so content never stays hidden.
    const sweep = () => {
      const limit = window.innerHeight * 1.12;
      pending.forEach((el) => {
        if (el.getBoundingClientRect().top < limit) reveal(el);
      });
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        sweep();
      });
    };

    const prime = () => {
      GROUPS.forEach(({ sel, variant, stagger }) => {
        document.querySelectorAll(sel).forEach((el, i) => {
          if (watched.has(el) || el.dataset.rvDone || el.closest(SKIP)) return;
          watched.add(el);
          el.classList.add("rv", variant);
          if (stagger) el.style.transitionDelay = `${(i % stagger) * 110}ms`;
          pending.add(el);
          io.observe(el);
        });
      });
      sweep();
    };

    prime();
    // Cards re-render when filters change — animate newly added ones too
    const mo = new MutationObserver(() => prime());
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      mo.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      // never leave anything stuck invisible if this effect is torn down
      pending.forEach((el) => el.classList.remove("rv", ...VARIANTS));
      pending.clear();
    };
  }, [pathname]);

  return null;
}
