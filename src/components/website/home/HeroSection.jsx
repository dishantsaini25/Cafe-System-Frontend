"use client";

/**
 * HeroSection.jsx  —  Beanstalk Cat Café
 *
 * Layout:
 *   • Full-viewport section (100svh for mobile browser bar support)
 *   • Background: v1.mp4 autoplay loop (muted), poster fallback image
 *   • Dark gradient overlay — darkens more as user scrolls (GSAP scrub)
 *
 * Entrance animations (GSAP — run once on mount):
 *   badge   →  y:30 opacity:0  →  y:0 opacity:1  (delay 0.2s)
 *   line 1  →  y:80 opacity:0  →  y:0 opacity:1  (delay 0.5s, clip reveal)
 *   line 2  →  y:80 opacity:0  →  y:0 opacity:1  (delay 0.7s, clip reveal)
 *   line 3  →  y:80 opacity:0  →  y:0 opacity:1  (delay 0.9s, clip reveal)
 *   sub-p   →  y:30 opacity:0  →  y:0 opacity:1  (delay 1.1s)
 *   CTAs    →  y:20 opacity:0  →  y:0 opacity:1  (delay 1.3s)
 *   stats   →  y:20 opacity:0  →  y:0 opacity:1  (stagger 0.12s, delay 1.5s)
 *
 * Scroll animations (GSAP ScrollTrigger + Lenis scrub):
 *   video   →  yPercent 0→18  (parallax drift)
 *   overlay →  opacity 0.55→0.82
 *   text wrap →  y:0→-60 opacity:1→0  (text exits upward)
 *
 * Responsive breakpoints:
 *   mobile  (<640px) — text stacks, smaller font, compact padding
 *   tablet  (640-1023px) — medium sizing
 *   desktop (≥1024px) — full large display
 */

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, MapPin, Star, Coffee } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  /* ── refs ─────────────────────────────────────────────────────────────── */
  const sectionRef  = useRef(null);
  const videoRef    = useRef(null);
  const overlayRef  = useRef(null);
  const textWrapRef = useRef(null);

  /* individual text element refs */
  const badgeRef   = useRef(null);
  const line1Ref   = useRef(null);
  const line2Ref   = useRef(null);
  const line3Ref   = useRef(null);
  const subRef     = useRef(null);
  const ctaRef     = useRef(null);
  const statsRef   = useRef(null);
  const scrollRef  = useRef(null);

  useEffect(() => {
    /* wait one tick so Lenis is ready */
    const raf = requestAnimationFrame(() => {
      const ctx = gsap.context(() => {

        /* ══════════════════════════════════════════════════════════════════
           ENTRANCE  —  timeline, plays once on load
        ══════════════════════════════════════════════════════════════════ */
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        /* set initial states */
        gsap.set(
          [badgeRef.current, subRef.current, ctaRef.current, scrollRef.current],
          { opacity: 0, y: 30 }
        );
        gsap.set(
          [line1Ref.current, line2Ref.current, line3Ref.current],
          { opacity: 0, y: 90 }
        );
        gsap.set(
          statsRef.current?.querySelectorAll(".stat-item") || [],
          { opacity: 0, y: 24 }
        );

        tl
          /* badge */
          .to(badgeRef.current, { opacity: 1, y: 0, duration: 0.7 }, 0.25)

          /* headline lines — clip reveal feel */
          .to(line1Ref.current, { opacity: 1, y: 0, duration: 0.85 }, 0.5)
          .to(line2Ref.current, { opacity: 1, y: 0, duration: 0.85 }, 0.68)
          .to(line3Ref.current, { opacity: 1, y: 0, duration: 0.85 }, 0.86)

          /* sub paragraph */
          .to(subRef.current, { opacity: 1, y: 0, duration: 0.7 }, 1.05)

          /* CTA buttons */
          .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.65 }, 1.22)

          /* stats — stagger */
          .to(
            statsRef.current?.querySelectorAll(".stat-item") || [],
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 },
            1.4
          )

          /* scroll indicator */
          .to(scrollRef.current, { opacity: 1, y: 0, duration: 0.5 }, 1.8);

        /* ══════════════════════════════════════════════════════════════════
           SCROLL  —  scrubbed by Lenis via gsap.ticker
        ══════════════════════════════════════════════════════════════════ */

        /* 1. Video parallax — drifts up at 18% of its height */
        gsap.to(videoRef.current, {
          yPercent: 18,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1.6,
          },
        });

        /* 2. Overlay darkens as user scrolls */
        gsap.to(overlayRef.current, {
          opacity: 0.82,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "65% top",
            scrub: 1,
          },
        });

        /* 3. Text block drifts up + fades out on scroll */
        gsap.to(textWrapRef.current, {
          y: -70,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "15% top",
            end: "60% top",
            scrub: 1.2,
          },
        });

      }, sectionRef);

      return () => ctx.revert();
    });

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="hero-section relative flex items-center overflow-hidden"
      style={{ height: "100svh", minHeight: "600px" }}
    >
      {/* ────────────────────────────────────────────────────────────────
          BACKGROUND VIDEO
      ──────────────────────────────────────────────────────────────── */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <video
          ref={videoRef}
          src="/v1.mp4"
          autoPlay
          loop
          muted
          playsInline
          poster="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1800&q=60"
          className="will-change-transform"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "115%",   /* extra height for parallax room */
            objectFit: "cover",
            objectPosition: "center",
            marginTop: "-7.5%",
          }}
        />
      </div>

      {/* ────────────────────────────────────────────────────────────────
          GRADIENT OVERLAY  (darkens on scroll via GSAP)
      ──────────────────────────────────────────────────────────────── */}
      <div
        ref={overlayRef}
        className="absolute inset-0 z-[1]"
        style={{
          opacity: 0.55,
          background:
            "linear-gradient(115deg, rgba(10,6,3,0.95) 0%, rgba(10,6,3,0.65) 50%, rgba(10,6,3,0.25) 100%)",
        }}
      />

      {/* Vignette + bottom fade */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 120% 80% at 30% 60%, transparent 40%, rgba(10,6,3,0.5) 100%)",
        }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 z-[2] pointer-events-none"
        style={{
          height: "220px",
          background: "linear-gradient(to top, #0a0603 0%, transparent 100%)",
        }}
      />

      {/* ────────────────────────────────────────────────────────────────
          TEXT CONTENT
      ──────────────────────────────────────────────────────────────── */}
      <div
        ref={textWrapRef}
        className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-24 will-change-transform"
      >
        <div className="max-w-[720px]">

          {/* ── Badges ── */}
          <div ref={badgeRef} className="flex flex-wrap gap-2 mb-7 sm:mb-9">
            <span
              className="inline-flex items-center gap-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase px-4 py-1.5"
              style={{
                background: "rgba(212,98,42,0.14)",
                border: "1px solid rgba(212,98,42,0.38)",
                color: "#f08050",
              }}
            >
              <MapPin size={10} />
              Jaipur, India
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase px-3 py-1.5"
              style={{
                background: "rgba(58,107,70,0.14)",
                border: "1px solid rgba(58,107,70,0.38)",
                color: "#6aab7e",
              }}
            >
              <Star size={10} className="fill-current" />
              4.9 · Cat Café
            </span>
          </div>

          {/* ── Headline  (3 lines, each clipped) ── */}
          <div className="overflow-hidden mb-1.5 sm:mb-2">
            <h1
              ref={line1Ref}
              className="font-bold leading-[1.04] tracking-tight text-[#f5efe6]"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "clamp(2.6rem, 7.5vw, 6.5rem)",
              }}
            >
              Sip Coffee,
            </h1>
          </div>

          <div className="overflow-hidden mb-1.5 sm:mb-2">
            <h1
              ref={line2Ref}
              className="font-bold leading-[1.04] tracking-tight"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "clamp(2.6rem, 7.5vw, 6.5rem)",
                background:
                  "linear-gradient(135deg, #e8b86d 0%, #f08050 48%, #c9922a 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Pet Cats.
            </h1>
          </div>

          <div className="overflow-hidden mb-7 sm:mb-10">
            <h1
              ref={line3Ref}
              className="font-bold leading-[1.04] tracking-tight text-[#a89070]"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                fontSize: "clamp(2.6rem, 7.5vw, 6.5rem)",
              }}
            >
              Feel at Home.
            </h1>
          </div>

          {/* ── Sub paragraph ── */}
          <p
            ref={subRef}
            className="leading-relaxed mb-8 sm:mb-10 text-[#c4a882]"
            style={{
              fontSize: "clamp(0.95rem, 1.8vw, 1.15rem)",
              maxWidth: "500px",
            }}
          >
            Jaipur's most beloved cat café — 12 resident cats, artisan brews,
            and homemade bites in the heart of the Pink City.
          </p>

          {/* ── CTAs ── */}
          <div
            ref={ctaRef}
            className="flex flex-wrap gap-3 sm:gap-4"
          >
            <Link
              href="/table/1"
              className="group inline-flex items-center gap-2 sm:gap-2.5 font-bold tracking-wide no-underline transition-all duration-300 rounded-full"
              style={{
                background: "linear-gradient(135deg, #d4622a, #f08050)",
                color: "white",
                boxShadow: "0 6px 30px rgba(212,98,42,0.45)",
                padding: "clamp(12px,2vw,16px) clamp(22px,4vw,36px)",
                fontSize: "clamp(13px,1.4vw,15px)",
              }}
            >
              <Coffee size={16} />
              Browse Menu
              <ArrowRight
                size={14}
                className="group-hover:translate-x-1 transition-transform duration-300"
              />
            </Link>

            <Link
              href="/about"
              className="inline-flex items-center font-bold tracking-wide no-underline transition-all duration-300 hover:bg-white/8 rounded-full"
              style={{
                color: "#f5efe6",
                border: "1.5px solid rgba(245,239,230,0.28)",
                padding: "clamp(12px,2vw,16px) clamp(22px,4vw,36px)",
                fontSize: "clamp(13px,1.4vw,15px)",
              }}
            >
              Our Story
            </Link>
          </div>

          {/* ── Stats ── */}
          <div
            ref={statsRef}
            className="flex flex-wrap gap-8 sm:gap-10 mt-12 sm:mt-16"
          >
            {[
              { num: "12+", label: "Resident Cats" },
              { num: "50+", label: "Menu Items" },
              { num: "10k+", label: "Happy Visitors" },
            ].map((s) => (
              <div key={s.label} className="stat-item">
                <p
                  className="font-bold text-[#f5efe6]"
                  style={{
                    fontFamily: "var(--font-playfair, serif)",
                    fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
                  }}
                >
                  {s.num}
                </p>
                <p
                  className="mt-1 tracking-[0.22em] uppercase"
                  style={{
                    color: "#7c5030",
                    fontSize: "clamp(9px, 1.1vw, 11px)",
                  }}
                >
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────────
          SCROLL INDICATOR
      ──────────────────────────────────────────────────────────────── */}
      <div
        ref={scrollRef}
        className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
        style={{ opacity: 0 }}
      >
        <span
          className="tracking-[0.35em] uppercase"
          style={{ color: "#7c5030", fontSize: "9px" }}
        >
          Scroll
        </span>
        {/* animated dot inside pill */}
        <div
          className="scroll-pill w-5 rounded-full flex items-start justify-center pt-2"
          style={{
            height: "36px",
            border: "1px solid rgba(124,80,48,0.5)",
          }}
        >
          <div
            className="scroll-dot w-1 rounded-full"
            style={{
              height: "12px",
              background: "#c9922a",
              animation: "scrollBounce 1.7s ease-in-out infinite",
            }}
          />
        </div>
      </div>

      {/* inline keyframe for scroll dot */}
      <style>{`
        @keyframes scrollBounce {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(10px); }
        }
      `}</style>
    </section>
  );
}
