"use client";

/**
 * WhyVisitSection.jsx  —  "Why Visit Beanstalk"
 *
 * 4 feature cards that animate on scroll.
 * GSAP ScrollTrigger:
 *  - Cards stagger in with fade + scale + y translation
 *  - Background counter number draws/fades in behind each card
 *  - Section heading lines reveal one by one
 *  - Decorative horizontal rule draws from left to right
 */

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    number: "01",
    icon: "🐱",
    title: "12 Resident Cats",
    desc: "Persians, Ragdolls, Maine Coons — all rescue animals, each with a name, a story, and an endless capacity for cuddles.",
    accent: "#d4622a",
  },
  {
    number: "02",
    icon: "☕",
    title: "Artisan Coffee",
    desc: "Single-origin beans sourced from Coorg and Chikmagalur. Cold brew, pour-over, or a velvety flat white — brewed to order.",
    accent: "#c9922a",
  },
  {
    number: "03",
    icon: "🧁",
    title: "Homemade Bites",
    desc: "Cat-ear cookies, paw waffles, Basque cheesecake — our pastry chef bakes everything fresh every morning.",
    accent: "#3a6b46",
  },
  {
    number: "04",
    icon: "✨",
    title: "Cozy Atmosphere",
    desc: "Amber lighting, lo-fi beats, cat toys scattered just right. Whether you're working or just sitting — this space holds you.",
    accent: "#c9922a",
  },
];

export default function WhyVisitSection() {
  const sectionRef  = useRef(null);
  const headRef     = useRef(null);
  const lineRef     = useRef(null);
  const cardRefs    = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {

      /* ── Heading reveal ── */
      gsap.fromTo(
        headRef.current.querySelectorAll(".head-line"),
        { opacity: 0, y: 60, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headRef.current,
            start: "top 84%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* ── Line draw ── */
      gsap.fromTo(
        lineRef.current,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 1.4,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: lineRef.current,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* ── Cards stagger ── */
      gsap.fromTo(
        cardRefs.current,
        {
          opacity: 0,
          y: 80,
          scale: 0.93,
          filter: "blur(4px)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.9,
          stagger: 0.13,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardRefs.current[0],
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* ── Background number fade-in per card (subtle) ── */
      cardRefs.current.forEach((card) => {
        if (!card) return;
        const num = card.querySelector(".bg-number");
        if (!num) return;
        gsap.fromTo(
          num,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 78%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 lg:py-44 overflow-hidden">

      {/* Ambient glow */}
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(212,98,42,0.07), transparent)",
          filter: "blur(100px)",
        }} />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        {/* ── Heading ── */}
        <div ref={headRef} className="mb-6">
          <p className="head-line text-[11px] font-bold tracking-[0.3em] uppercase mb-6"
            style={{ color: "#c9922a" }}>
            Why Visit Beanstalk?
          </p>
          <h2 className="head-line text-[clamp(2.6rem,5.5vw,5rem)] font-bold leading-[1.08] tracking-tight"
            style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
            Four reasons to
          </h2>
          <h2 className="head-line text-[clamp(2.6rem,5.5vw,5rem)] font-bold leading-[1.08] tracking-tight mb-8"
            style={{
              fontFamily: "var(--font-playfair, serif)",
              background: "linear-gradient(135deg, #e8b86d, #f08050, #c9922a)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
            fall in love.
          </h2>
        </div>

        {/* Decorative line */}
        <div ref={lineRef} className="h-px mb-20"
          style={{ background: "linear-gradient(90deg, #c9922a40, transparent)" }} />

        {/* ── Cards grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f, i) => (
            <div
              key={f.number}
              ref={(el) => { cardRefs.current[i] = el; }}
              className="relative overflow-hidden rounded-3xl p-8 group cursor-default"
              style={{
                background: "linear-gradient(145deg, rgba(61,32,9,0.5), rgba(26,15,5,0.7))",
                border: "1px solid rgba(201,146,42,0.14)",
              }}
            >
              {/* Background watermark number */}
              <div className="bg-number absolute -bottom-4 -right-3 text-[8rem] font-black leading-none select-none pointer-events-none"
                style={{
                  fontFamily: "var(--font-playfair, serif)",
                  color: `${f.accent}14`,
                  opacity: 0, // start hidden — GSAP animates it in
                }}>
                {f.number}
              </div>

              {/* Top: icon */}
              <div className="text-5xl mb-7 block">{f.icon}</div>

              {/* Number label */}
              <p className="text-[10px] font-bold tracking-[0.25em] uppercase mb-4"
                style={{ color: f.accent }}>
                {f.number}
              </p>

              {/* Title */}
              <h3 className="text-xl font-bold mb-4 leading-tight"
                style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
                {f.title}
              </h3>

              {/* Desc */}
              <p className="text-sm leading-[1.8]" style={{ color: "#a89070" }}>
                {f.desc}
              </p>

              {/* Hover accent glow */}
              <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 50% 0%, ${f.accent}16, transparent 70%)`,
                }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
