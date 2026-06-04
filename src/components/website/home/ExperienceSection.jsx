"use client";

/**
 * ExperienceSection.jsx  —  "The Beanstalk Experience"
 *
 * This is the scroll-heavy, most premium section.
 * It has TWO sub-parts:
 *
 * PART A – Layered Parallax Stack
 *   Three images stacked, each moving at a different yPercent speed.
 *   The depth effect creates a sense of three-dimensionality.
 *
 * PART B – Pinned Horizontal Slider
 *   Section is pinned while the track slides horizontally.
 *   Each panel fades + scales in as it enters the viewport.
 *   scrub: true makes it feel like a physical scroll-controlled slider.
 */

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ── Image data ── */
const PARALLAX_IMGS = [
  {
    src: "https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=900&q=85",
    alt: "Luna the Scottish Fold cat resting on a café cushion",
    caption: "Meet Luna",
    speed: 0,      // base layer — no extra movement
    zIndex: 3,
    size: "large",
  },
  {
    src: "https://images.unsplash.com/photo-1577368211130-4bbd0181ddf0?w=800&q=80",
    alt: "Dalgona whipped coffee drink at Beanstalk",
    caption: "Craft Drinks",
    speed: -18,    // moves up faster = feels closer
    zIndex: 2,
    size: "medium",
  },
  {
    src: "https://images.unsplash.com/photo-1586671267731-da2cf3ceeb80?w=700&q=80",
    alt: "Cat sitting in a warm cozy corner",
    caption: "Cozy Corners",
    speed: -32,    // moves up fastest = feels closest
    zIndex: 1,
    size: "small",
  },
];

const SLIDER_PANELS = [
  {
    src: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=900&q=85",
    alt: "Perfect espresso shot with rich crema",
    label: "01",
    title: "The Espresso",
    desc: "Single-origin beans. Extracted at 93°C. A ritual, not a routine.",
  },
  {
    src: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=900&q=85",
    alt: "Ceremonial grade matcha whisked to perfection",
    label: "02",
    title: "The Matcha",
    desc: "Grade-A ceremonial matcha, whisked by hand. Earthy, grassy, calm.",
  },
  {
    src: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=900&q=85",
    alt: "Barista pouring an oat milk latte",
    label: "03",
    title: "Latte Art",
    desc: "Every cup is a canvas. Our baristas pull rosettes in their sleep.",
  },
  {
    src: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=900&q=85",
    alt: "Cat-shaped waffles on a wooden board",
    label: "04",
    title: "Cat-Shaped Waffles",
    desc: "Fluffy, golden, paw-printed. The most Instagrammed item on our menu.",
  },
];

export default function ExperienceSection() {
  const sectionRef      = useRef(null);
  /* parallax refs */
  const parallaxRef     = useRef(null);
  const imgRefs         = useRef([]);
  /* slider refs */
  const sliderRef       = useRef(null);
  const trackRef        = useRef(null);
  const panelRefs       = useRef([]);
  /* heading refs */
  const headingRef      = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {

      /* ════════════════════════════════════════════════
         HEADING — split-char reveal on scroll
      ════════════════════════════════════════════════ */
      gsap.fromTo(
        headingRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* ════════════════════════════════════════════════
         PART A — Layered parallax images
         Each image moves at a different speed giving
         the illusion of depth / layers.
      ════════════════════════════════════════════════ */
      imgRefs.current.forEach((img, i) => {
        if (!img) return;
        const speed = PARALLAX_IMGS[i].speed;

        /* entrance reveal */
        gsap.fromTo(
          img,
          { opacity: 0, scale: 1.1, y: 40 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.1,
            delay: i * 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: parallaxRef.current,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );

        /* ongoing parallax while in viewport */
        if (speed !== 0) {
          gsap.to(img, {
            yPercent: speed,
            ease: "none",
            scrollTrigger: {
              trigger: parallaxRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.6,
            },
          });
        }
      });

      /* ════════════════════════════════════════════════
         PART B — Pinned horizontal slider
         The outer wrapper is pinned while the inner
         track translates leftward driven by scroll.
      ════════════════════════════════════════════════ */
      const panelCount   = SLIDER_PANELS.length;
      const panelWidth   = sliderRef.current?.offsetWidth || 0;
      const totalScroll  = panelWidth * (panelCount - 1);

      gsap.to(trackRef.current, {
        x: () => -totalScroll,
        ease: "none",
        scrollTrigger: {
          trigger: sliderRef.current,
          start: "top top",
          end: () => `+=${totalScroll}`,
          pin: true,
          scrub: 0.8,          // lower = more responsive to scroll
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      /* ── Individual panel reveal as they enter ── */
      panelRefs.current.forEach((panel, i) => {
        if (!panel || i === 0) return; // first panel already visible
        gsap.fromTo(
          panel.querySelector(".panel-img"),
          { scale: 1.08, opacity: 0.6 },
          {
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sliderRef.current,
              start: () => `top top+=${panelWidth * (i - 0.5)}`,
              end:   () => `top top+=${panelWidth * i}`,
              scrub: 0.8,
              containerAnimation: gsap.getById("slider-tween") || undefined,
            },
          }
        );
      });

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef}>

      {/* ═══════════════════════════════════════════════
          SECTION HEADER
      ═══════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-28">
        <p className="text-[11px] font-bold tracking-[0.3em] uppercase mb-6 text-center"
          style={{ color: "#c9922a" }}>
          The Beanstalk Experience
        </p>
        <h2 ref={headingRef}
          className="text-center text-[clamp(2.8rem,6vw,5.5rem)] font-bold leading-[1.08] tracking-tight"
          style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
          Every moment,
          <br />
          <span style={{
            background: "linear-gradient(135deg, #e8b86d 0%, #f08050 60%, #c9922a 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            crafted for you.
          </span>
        </h2>
      </div>

      {/* ═══════════════════════════════════════════════
          PART A — Layered parallax stack
      ═══════════════════════════════════════════════ */}
      <div ref={parallaxRef} className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-32">
        {/* Full-bleed ambient glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(201,146,42,0.07), transparent)",
          }} />

        <div className="relative grid grid-cols-12 grid-rows-2 gap-5"
          style={{ minHeight: "680px" }}>

          {/* Large base image — col 1-8, row 1-2 */}
          <div className="col-span-12 md:col-span-8 row-span-2 relative overflow-hidden rounded-3xl"
            style={{ border: "1px solid rgba(201,146,42,0.12)", minHeight: "400px" }}>
            <img
              ref={(el) => { imgRefs.current[0] = el; }}
              src={PARALLAX_IMGS[0].src}
              alt={PARALLAX_IMGS[0].alt}
              className="w-full h-full object-cover will-change-transform"
              style={{ minHeight: "400px" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6">
              <p className="text-[10px] tracking-[0.25em] uppercase mb-1" style={{ color: "#c9922a" }}>
                {PARALLAX_IMGS[0].caption}
              </p>
              <p className="text-xl font-bold" style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
                Our cats are the heart of Beanstalk.
              </p>
            </div>
          </div>

          {/* Medium image — col 9-12, row 1 */}
          <div className="col-span-12 md:col-span-4 row-span-1 relative overflow-hidden rounded-3xl"
            style={{ border: "1px solid rgba(201,146,42,0.12)", minHeight: "200px" }}>
            <img
              ref={(el) => { imgRefs.current[1] = el; }}
              src={PARALLAX_IMGS[1].src}
              alt={PARALLAX_IMGS[1].alt}
              className="w-full h-full object-cover will-change-transform"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4">
              <p className="text-sm font-semibold" style={{ color: "#f5efe6" }}>{PARALLAX_IMGS[1].caption}</p>
            </div>
          </div>

          {/* Small image — col 9-12, row 2 */}
          <div className="col-span-12 md:col-span-4 row-span-1 relative overflow-hidden rounded-3xl"
            style={{ border: "1px solid rgba(201,146,42,0.12)", minHeight: "200px" }}>
            <img
              ref={(el) => { imgRefs.current[2] = el; }}
              src={PARALLAX_IMGS[2].src}
              alt={PARALLAX_IMGS[2].alt}
              className="w-full h-full object-cover will-change-transform"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4">
              <p className="text-sm font-semibold" style={{ color: "#f5efe6" }}>{PARALLAX_IMGS[2].caption}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════
          PART B — Pinned horizontal scroll slider
      ═══════════════════════════════════════════════ */}
      <div className="pb-4">
        <div className="px-5 sm:px-8 lg:px-12 mb-12 max-w-7xl mx-auto">
          <p className="text-[11px] font-bold tracking-[0.3em] uppercase mb-4" style={{ color: "#c9922a" }}>
            Our Signature Offerings
          </p>
          <h3 className="text-[clamp(2rem,4vw,3.5rem)] font-bold leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
            Scroll to explore
          </h3>
        </div>

        {/* Pinned outer container */}
        <div ref={sliderRef} className="relative overflow-hidden" style={{ height: "85vh" }}>
          {/* Horizontal track */}
          <div ref={trackRef}
            className="flex h-full will-change-transform"
            style={{ width: `${SLIDER_PANELS.length * 100}vw` }}>

            {SLIDER_PANELS.map((panel, i) => (
              <div
                key={panel.label}
                ref={(el) => { panelRefs.current[i] = el; }}
                className="relative flex-shrink-0 h-full flex items-end"
                style={{ width: "100vw", padding: "0 5vw 6vh" }}
              >
                {/* Full-panel background image */}
                <img
                  className="panel-img absolute inset-0 w-full h-full object-cover will-change-transform"
                  src={panel.src}
                  alt={panel.alt}
                />
                {/* Dark gradient */}
                <div className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(10,6,3,0.92) 0%, rgba(10,6,3,0.3) 50%, transparent 100%)",
                  }} />

                {/* Panel text */}
                <div className="relative z-10 max-w-2xl">
                  <p className="text-[11px] font-bold tracking-[0.3em] uppercase mb-3"
                    style={{ color: "#c9922a" }}>
                    {panel.label} / {String(SLIDER_PANELS.length).padStart(2, "0")}
                  </p>
                  <h3 className="text-[clamp(2.4rem,5vw,5rem)] font-bold leading-tight tracking-tight mb-4"
                    style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
                    {panel.title}
                  </h3>
                  <p className="text-base leading-relaxed max-w-md" style={{ color: "#a89070" }}>
                    {panel.desc}
                  </p>
                </div>

                {/* Panel number — large watermark */}
                <div className="absolute top-8 right-12 text-[10rem] font-black leading-none select-none pointer-events-none"
                  style={{
                    fontFamily: "var(--font-playfair, serif)",
                    color: "rgba(201,146,42,0.07)",
                  }}>
                  {panel.label}
                </div>
              </div>
            ))}
          </div>

          {/* Progress dots */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-20">
            {SLIDER_PANELS.map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full"
                style={{ background: i === 0 ? "#c9922a" : "rgba(201,146,42,0.3)" }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
