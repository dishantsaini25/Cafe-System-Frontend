"use client";

/**
 * GallerySection.jsx  —  "Gallery Preview"
 *
 * A pinned horizontal scroll gallery.
 * The container is pinned by ScrollTrigger while
 * the inner strip translates leftward as the user scrolls.
 *
 * Each image has an individual scale + brightness entrance
 * effect keyed to the scroll progress of the main tween.
 *
 * The strip is slightly wider than viewport to ensure
 * full images are visible at the end of the scroll.
 */

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const GALLERY = [
  {
    src: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1000&q=85",
    alt: "The main lounge at Beanstalk — warm amber lighting",
    label: "The Lounge",
    wide: true,
  },
  {
    src: "https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=800&q=85",
    alt: "Luna the cat sitting on a velvet chair",
    label: "Meet Luna",
  },
  {
    src: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=85",
    alt: "Morning pour-over coffee at Beanstalk",
    label: "Morning Ritual",
  },
  {
    src: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=85",
    alt: "Matcha tiramisu on a slate board",
    label: "Matcha Tiramisu",
  },
  {
    src: "https://images.unsplash.com/photo-1586671267731-da2cf3ceeb80?w=800&q=85",
    alt: "Sleepy cat in a cozy café corner",
    label: "Cozy Corner",
  },
  {
    src: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=85",
    alt: "Lavender Earl Grey in a ceramic cup",
    label: "Earl Grey",
  },
];

export default function GallerySection() {
  const wrapperRef  = useRef(null);
  const stripRef    = useRef(null);
  const imgRefs     = useRef([]);
  const headingRef  = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      /* ── Heading reveal ── */
      gsap.fromTo(
        headingRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, duration: 1, ease: "power3.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* ── Horizontal strip scroll ── */
      const strip      = stripRef.current;
      const wrapper    = wrapperRef.current;
      const stripWidth = strip.scrollWidth;
      const wrapWidth  = wrapper.offsetWidth;
      const distance   = stripWidth - wrapWidth;

      const tween = gsap.to(strip, {
        x: () => -distance,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: () => `+=${distance * 1.1}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      /* ── Individual image scale-in as it enters viewport ── */
      imgRefs.current.forEach((img) => {
        if (!img) return;
        gsap.fromTo(
          img,
          { scale: 1.12, filter: "brightness(0.6)" },
          {
            scale: 1,
            filter: "brightness(1)",
            ease: "none",
            scrollTrigger: {
              trigger: wrapper,
              start: "top top",
              end: () => `+=${distance * 1.1}`,
              scrub: 1.2,
              containerAnimation: tween,
            },
          }
        );
      });

    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section>
      {/* ── Section header (outside pinned zone) ── */}
      <div ref={headingRef} className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold tracking-[0.3em] uppercase mb-5"
              style={{ color: "#c9922a" }}>
              Gallery
            </p>
            <h2 className="text-[clamp(2.6rem,5.5vw,5rem)] font-bold leading-[1.08] tracking-tight"
              style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
              Life at{" "}
              <span style={{
                background: "linear-gradient(135deg, #e8b86d, #f08050)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                Beanstalk
              </span>
            </h2>
          </div>
          <Link href="/gallery"
            className="inline-flex items-center gap-2 group no-underline font-semibold text-sm transition-colors"
            style={{ color: "#a89070" }}>
            View all photos
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>

      {/* ── Pinned horizontal gallery strip ── */}
      <div ref={wrapperRef} className="relative overflow-hidden" style={{ height: "80vh" }}>
        <div ref={stripRef}
          className="flex h-full items-stretch gap-5 will-change-transform"
          style={{ paddingLeft: "5vw", paddingRight: "5vw", width: "max-content" }}>

          {GALLERY.map((img, i) => (
            <div
              key={img.label}
              className="relative flex-shrink-0 overflow-hidden rounded-3xl group"
              style={{
                width: img.wide ? "55vw" : "35vw",
                maxWidth: img.wide ? "900px" : "560px",
                border: "1px solid rgba(201,146,42,0.12)",
              }}
            >
              <img
                ref={(el) => { imgRefs.current[i] = el; }}
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover will-change-transform transition-transform duration-700 group-hover:scale-[1.04]"
              />
              {/* Caption overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-7 left-7">
                <p className="text-[10px] font-bold tracking-[0.25em] uppercase mb-1.5"
                  style={{ color: "#c9922a" }}>
                  0{i + 1}
                </p>
                <p className="text-lg font-bold"
                  style={{ fontFamily: "var(--font-playfair, serif)", color: "#f5efe6" }}>
                  {img.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
