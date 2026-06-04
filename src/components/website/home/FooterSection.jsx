"use client";

/**
 * FooterSection.jsx
 * CTA + footer.
 * GSAP ScrollTrigger: big headline characters scale up from below.
 */

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { Coffee, MapPin, Clock, Star, Heart, ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function FooterSection() {
  const ctaRef    = useRef(null);
  const bigTextRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {

      /* Big text scale entrance */
      gsap.fromTo(
        bigTextRef.current,
        { opacity: 0, scale: 0.85, y: 60 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: bigTextRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* Content fade in */
      gsap.fromTo(
        ctaRef.current.querySelectorAll(".cta-item"),
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ctaRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );

    }, ctaRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* ── CTA Section ── */}
      <section ref={ctaRef} className="relative py-36 overflow-hidden text-center">
        {/* Background glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[900px] h-[500px] rounded-full"
            style={{
              background: "radial-gradient(ellipse, rgba(212,98,42,0.18), rgba(201,146,42,0.08), transparent)",
              filter: "blur(160px)",
            }} />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-5">
          {/* Big headline */}
          <div ref={bigTextRef} className="mb-10">
            <p className="cta-item text-[11px] font-bold tracking-[0.3em] uppercase mb-8"
              style={{ color: "#c9922a" }}>
              Come say hello
            </p>
            <h2 className="text-[clamp(3rem,8vw,8rem)] font-bold leading-[1.0] tracking-tight"
              style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
              Ready to meet
              <br />
              <span style={{
                background: "linear-gradient(135deg, #e8b86d 0%, #f08050 50%, #c9922a 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                the cats?
              </span>
            </h2>
          </div>

          <p className="cta-item text-xl leading-relaxed max-w-xl mx-auto mb-12"
            style={{ color: "#a89070" }}>
            Scan your table's QR code to order, or walk in any day. Our 12 resident
            cats are always on duty.
          </p>

          {/* CTA buttons */}
          <div className="cta-item flex flex-wrap justify-center gap-4 mb-16">
            <Link href="/table/1"
              className="group inline-flex items-center gap-2.5 px-10 py-5 rounded-full font-bold text-base no-underline transition-all duration-300"
              style={{
                background: "linear-gradient(135deg, #d4622a, #f08050)",
                color: "white",
                boxShadow: "0 8px 40px rgba(212,98,42,0.45)",
              }}>
              <Coffee size={19} />
              Order Now
              <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/contact"
              className="inline-flex items-center gap-2.5 px-10 py-5 rounded-full font-bold text-base no-underline transition-all hover:bg-white/6"
              style={{ color: "#f5efe6", border: "1.5px solid rgba(245,239,230,0.2)" }}>
              Get Directions
            </Link>
          </div>

          {/* Info row */}
          <div className="cta-item flex flex-wrap justify-center gap-10">
            {[
              { icon: <Clock size={14} />, text: "9 AM – 9 PM · All Days" },
              { icon: <MapPin size={14} />, text: "C-12, MI Road, Jaipur" },
              { icon: <Star size={14} className="fill-current" />, text: "4.9 / 5.0 · 10k+ Visits" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2 text-sm"
                style={{ color: "#7c5030" }}>
                <span style={{ color: "#c9922a" }}>{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-12" style={{ borderTop: "1px solid rgba(201,146,42,0.1)" }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <span className="text-3xl">🐱</span>
              <div>
                <p className="text-xl font-bold"
                  style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
                  Beanstalk
                </p>
                <p className="text-[9px] tracking-[0.3em] uppercase" style={{ color: "#7c5030" }}>
                  Cat Café · Jaipur
                </p>
              </div>
            </div>

            {/* Nav links */}
            <div className="flex gap-8 text-sm">
              {[["Home", "/"], ["About", "/about"], ["Gallery", "/gallery"], ["Contact", "/contact"]].map(
                ([label, href]) => (
                  <Link key={label} href={href}
                    className="no-underline transition-colors hover:text-[#e8b86d]"
                    style={{ color: "#7c5030" }}>
                    {label}
                  </Link>
                )
              )}
            </div>

            {/* Credit */}
            <p className="text-xs flex items-center gap-1" style={{ color: "#3d2009" }}>
              Made with <Heart size={11} className="fill-current" style={{ color: "#d4622a" }} /> in Jaipur
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
