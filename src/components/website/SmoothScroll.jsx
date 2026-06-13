"use client";

/**
 * SmoothScroll.jsx
 * Initialises Lenis + GSAP ticker sync.
 * Disabled automatically on /menu page (QR customer page)
 * because Lenis interferes with native mobile scroll momentum
 * on the 2-column card grid.
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null);
  const pathname = usePathname();

  // Disable on QR menu page — native scroll feels better on mobile
  const disabled = pathname === "/menu";

  useEffect(() => {
    if (disabled) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.2,
    });

    lenisRef.current = lenis;

    // Sync GSAP ScrollTrigger with Lenis scroll updates
    lenis.on("scroll", ScrollTrigger.update);

    // Native RAF loop (more stable than GSAP ticker on tab refocus/lag)
    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // ResizeObserver to handle dynamic height changes (e.g. image loads, transitions)
    const resizeObserver = new ResizeObserver(() => {
      lenis.resize();
    });

    if (document.body) {
      resizeObserver.observe(document.body);
    }

    return () => {
      lenis.destroy();
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [disabled]);

  return <>{children}</>;
}
