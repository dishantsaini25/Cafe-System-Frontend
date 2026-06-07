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
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(tick);
    };
  }, [disabled]);

  return <>{children}</>;
}
