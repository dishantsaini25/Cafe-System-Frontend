"use client";

/**
 * SmoothScroll.jsx
 * Initialises Lenis for silky smooth scrolling and
 * feeds its RAF tick into GSAP's ScrollTrigger so
 * both libraries stay perfectly in sync.
 */

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null);

  useEffect(() => {
    /* ── 1. Create Lenis instance ── */
    const lenis = new Lenis({
      duration: 1.4,          // scroll lerp duration
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo ease
      orientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    /* ── 2. Sync Lenis RAF with GSAP ticker ── */
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000); // GSAP uses seconds, Lenis uses ms
    });

    gsap.ticker.lagSmoothing(0); // disable lag smoothing for frame-perfect scroll

    /* ── 3. Tell ScrollTrigger to use Lenis scroll values ── */
    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      lenis.destroy();
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
    };
  }, []);

  return <>{children}</>;
}
