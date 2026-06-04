"use client";

/**
 * AboutSection.jsx
 * Two-column layout (text | image).
 * GSAP ScrollTrigger animations:
 *  - Image: scale from 1.15 → 1 + opacity 0 → 1 (clip reveal effect)
 *  - Each text line slides up in staggered sequence
 *  - Decorative line draws from 0 → 100% width on scroll
 */

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const sectionRef  = useRef(null);
  const imgRef      = useRef(null);
  const imgWrapRef  = useRef(null);
  const lineRef     = useRef(null);
  const textLinesRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {

      /* ── Image clip + scale reveal ── */
      gsap.fromTo(
        imgRef.current,
        { scale: 1.18, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 1.4,
          ease: "power3.out",
          scrollTrigger: {
            trigger: imgWrapRef.current,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* ── Subtle parallax on image while in viewport ── */
      gsap.to(imgRef.current, {
        yPercent: -10,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
        },
      });

      /* ── Text lines stagger in ── */
      gsap.fromTo(
        textLinesRef.current,
        { opacity: 0, y: 50, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.9,
          stagger: 0.13,
          ease: "power3.out",
          scrollTrigger: {
            trigger: textLinesRef.current[0],
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* ── Decorative line draw ── */
      gsap.fromTo(
        lineRef.current,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 1.2,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: lineRef.current,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        }
      );

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const addRef = (el, i) => { textLinesRef.current[i] = el; };

  return (
    <section ref={sectionRef} className="relative py-32 lg:py-44 overflow-hidden">

      {/* Ambient glow */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(201,146,42,0.07), transparent)", filter: "blur(80px)" }} />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-28 items-center">

          {/* ── Left: text column ── */}
          <div>
            {/* Overline */}
            <p ref={(el) => addRef(el, 0)}
              className="text-[11px] font-bold tracking-[0.3em] uppercase mb-6"
              style={{ color: "#c9922a" }}>
              About Beanstalk
            </p>

            {/* Headline */}
            <h2 ref={(el) => addRef(el, 1)}
              className="text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[1.1] tracking-tight mb-2"
              style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
              A safe haven for
            </h2>
            <h2 ref={(el) => addRef(el, 2)}
              className="text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[1.1] tracking-tight mb-8"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                background: "linear-gradient(135deg, #e8b86d, #f08050)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
              humans & cats.
            </h2>

            {/* Decorative line */}
            <div ref={lineRef} className="h-px w-full mb-8"
              style={{ background: "linear-gradient(90deg, #c9922a, transparent)" }} />

            <p ref={(el) => addRef(el, 3)}
              className="text-base leading-[1.85] mb-5"
              style={{ color: "#a89070" }}>
              Nestled on MI Road in Jaipur, Beanstalk is more than a café. The
              moment a purring cat settles on your lap, the entire world slows
              down. That's the magic we've bottled.
            </p>
            <p ref={(el) => addRef(el, 4)}
              className="text-base leading-[1.85] mb-10"
              style={{ color: "#a89070" }}>
              We partner with local shelters to give rescue cats a forever home —
              while giving you the rare joy of genuine feline company. Every cat
              here has a name, a story, and an opinion about your coffee order.
            </p>

            {/* Stats row */}
            <div ref={(el) => addRef(el, 5)} className="flex gap-10 mb-10">
              {[
                { num: "2020", label: "Est." },
                { num: "12", label: "Resident Cats" },
                { num: "10k+", label: "Happy Guests" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold"
                    style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
                    {s.num}
                  </p>
                  <p className="text-[10px] tracking-[0.2em] uppercase mt-0.5"
                    style={{ color: "#7c5030" }}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <div ref={(el) => addRef(el, 6)}>
              <Link href="/about"
                className="inline-flex items-center gap-2.5 group no-underline font-semibold text-sm transition-colors"
                style={{ color: "#e8b86d" }}>
                Read our full story
                <ArrowRight size={15} className="group-hover:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>

          {/* ── Right: image column ── */}
          <div ref={imgWrapRef} className="relative overflow-hidden rounded-3xl aspect-[4/5]"
            style={{ border: "1px solid rgba(201,146,42,0.15)" }}>
            <img
              ref={imgRef}
              src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=900&q=85"
              alt="Barista crafting an artisan pour-over at Beanstalk café"
              className="w-full h-full object-cover will-change-transform"
            />
            {/* subtle inner frame */}
            <div className="absolute inset-0 rounded-3xl pointer-events-none"
              style={{ boxShadow: "inset 0 0 60px rgba(0,0,0,0.4)" }} />

            {/* Floating caption badge */}
            <div className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl"
              style={{
                background: "rgba(10,6,3,0.8)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(201,146,42,0.2)",
              }}>
              <p className="text-[11px] tracking-[0.2em] uppercase mb-1" style={{ color: "#c9922a" }}>
                Opened in 2020
              </p>
              <p className="text-sm font-semibold" style={{ color: "#f5efe6" }}>
                Jaipur's first cat café — born from love, brewed with heart.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
