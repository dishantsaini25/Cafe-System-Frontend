"use client";

/**
 * HeroSection.jsx
 * Full-screen hero with:
 *  - Framer Motion text entrance (staggered lines)
 *  - GSAP ScrollTrigger parallax on the hero image
 *  - GSAP-animated navbar background change on scroll
 */

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, MapPin, Star, Coffee } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ── animation variants for Framer Motion entrance ── */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 60, filter: "blur(8px)" },
  show:   { opacity: 1, y: 0,  filter: "blur(0px)",
             transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] } },
};
const fadeIn = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 1, ease: "easeOut" } },
};

export default function HeroSection() {
  const sectionRef    = useRef(null);
  const imgWrapRef    = useRef(null);
  const imgRef        = useRef(null);
  const overlayRef    = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      /* ── Parallax: image drifts up slower than scroll ── */
      gsap.to(imgRef.current, {
        yPercent: 22,          // image moves 22% of its height upward
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.4,          // smooth lag for premium feel
        },
      });

      /* ── Overlay darkens slightly as user scrolls ── */
      gsap.to(overlayRef.current, {
        opacity: 0.75,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "80% top",
          scrub: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen min-h-[700px] flex items-center overflow-hidden"
    >
      {/* ── Background image (parallax target) ── */}
      <div ref={imgWrapRef} className="absolute inset-0 will-change-transform">
        <img
          ref={imgRef}
          src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1800&q=90"
          alt="Beanstalk cat café interior — warm, cozy lounge"
          className="w-full h-[130%] object-cover object-center -mt-[15%] will-change-transform"
        />
      </div>

      {/* ── Dark overlay ── */}
      <div
        ref={overlayRef}
        className="absolute inset-0 opacity-55"
        style={{
          background:
            "linear-gradient(120deg, rgba(10,6,3,0.92) 0%, rgba(10,6,3,0.55) 55%, rgba(10,6,3,0.3) 100%)",
        }}
      />

      {/* ── Bottom fade to next section ── */}
      <div
        className="absolute bottom-0 left-0 right-0 h-52 pointer-events-none z-10"
        style={{
          background:
            "linear-gradient(to top, #0a0603 0%, transparent 100%)",
        }}
      />

      {/* ── Text content (Framer Motion stagger) ── */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-20 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full"
      >
        <div className="max-w-[700px]">
          {/* Location badge */}
          <motion.div variants={fadeIn} className="flex flex-wrap gap-2 mb-8">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase"
              style={{ background: "rgba(212,98,42,0.14)", border: "1px solid rgba(212,98,42,0.35)", color: "#f08050" }}>
              <MapPin size={10} /> Jaipur, India
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase"
              style={{ background: "rgba(58,107,70,0.14)", border: "1px solid rgba(58,107,70,0.35)", color: "#6aab7e" }}>
              <Star size={10} className="fill-current" /> 4.9 · Cat Café
            </span>
          </motion.div>

          {/* Main headline — each line animates independently */}
          <div className="overflow-hidden mb-3">
            <motion.h1 variants={fadeUp}
              className="font-serif text-[clamp(3.2rem,7.5vw,6.5rem)] font-bold leading-[1.05] tracking-tight text-[#f5efe6]"
              style={{ fontFamily: "var(--font-playfair, serif)" }}>
              Sip Coffee,
            </motion.h1>
          </div>
          <div className="overflow-hidden mb-3">
            <motion.h1 variants={fadeUp}
              className="font-serif text-[clamp(3.2rem,7.5vw,6.5rem)] font-bold leading-[1.05] tracking-tight"
              style={{
                fontFamily: "var(--font-playfair, serif)",
                background: "linear-gradient(135deg, #e8b86d 0%, #f08050 50%, #c9922a 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
              Pet Cats.
            </motion.h1>
          </div>
          <div className="overflow-hidden mb-10">
            <motion.h1 variants={fadeUp}
              className="font-serif text-[clamp(3.2rem,7.5vw,6.5rem)] font-bold leading-[1.05] tracking-tight text-[#a89070]"
              style={{ fontFamily: "var(--font-playfair, serif)" }}>
              Feel at Home.
            </motion.h1>
          </div>

          {/* Sub */}
          <motion.p variants={fadeUp}
            className="text-[#c4a882] text-lg leading-relaxed max-w-[500px] mb-10">
            Jaipur's most beloved cat café — 12 resident cats, artisan brews,
            and homemade bites in the heart of the Pink City.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <Link href="/table/1"
              className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-bold text-sm tracking-wide no-underline transition-all duration-300"
              style={{
                background: "linear-gradient(135deg, #d4622a, #f08050)",
                color: "white",
                boxShadow: "0 6px 30px rgba(212,98,42,0.45)",
              }}>
              <Coffee size={17} />
              Browse Menu
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
            <Link href="/about"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-bold text-sm tracking-wide no-underline transition-all duration-300 hover:bg-white/8"
              style={{ color: "#f5efe6", border: "1.5px solid rgba(245,239,230,0.25)" }}>
              Our Story
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div variants={fadeIn} className="flex gap-10 mt-16">
            {[
              { num: "12+", label: "Resident Cats" },
              { num: "50+", label: "Menu Items" },
              { num: "10k+", label: "Happy Visitors" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold text-[#f5efe6]"
                  style={{ fontFamily: "var(--font-playfair, serif)" }}>
                  {s.num}
                </p>
                <p className="text-[10px] text-[#7c5030] mt-1 tracking-[0.22em] uppercase">
                  {s.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* ── Scroll indicator ── */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
      >
        <span className="text-[9px] tracking-[0.35em] uppercase text-[#7c5030]">Scroll</span>
        <motion.div
          animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.7, ease: "easeInOut" }}
          className="w-5 h-9 rounded-full flex items-start justify-center pt-2"
          style={{ border: "1px solid rgba(124,80,48,0.5)" }}>
          <div className="w-1 h-3 rounded-full" style={{ background: "#c9922a" }} />
        </motion.div>
      </motion.div>
    </section>
  );
}
