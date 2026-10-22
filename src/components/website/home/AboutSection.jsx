"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const sectionRef = useRef(null);
  const textRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      
      // Text reveal
      gsap.fromTo(textRef.current?.querySelectorAll(".reveal-text"),
        { y: 100, opacity: 0, filter: "blur(8px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          stagger: 0.15,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Image reveal
      gsap.fromTo(imageRef.current,
        { scale: 0.9, opacity: 0, rotation: -5 },
        {
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 1.2,
          ease: "back.out(1.2)",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 60%",
            toggleActions: "play none none reverse",
          },
        }
      );

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 lg:py-32 bg-gradient-to-b from-[#0a0603] to-[#120c07]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          {/* Left Content */}
          <div ref={textRef} className="space-y-6">
            <p className="reveal-text text-[#c9922a] text-[11px] font-bold tracking-[0.3em] uppercase">
              Our Story
            </p>
            <h2 className="reveal-text text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight"
              style={{ fontFamily: "var(--font-playfair, serif)" }}>
              A sanctuary for
              <br />
              <span className="bg-gradient-to-r from-[#e8b86d] to-[#f08050] bg-clip-text text-transparent">
                coffee lovers
              </span>
            </h2>
            <p className="reveal-text text-[#a89070] leading-relaxed">
              Nestled in the heart of Jaipur, we've created more than just a café. 
              It's a place where time slows down, conversations flow, and every corner 
              tells a story.
            </p>
            <p className="reveal-text text-[#a89070] leading-relaxed">
              Our beans are sourced from the finest estates, roasted to perfection, 
              and brewed with passion. Whether you're here for work or leisure, 
              you'll find your perfect spot.
            </p>
            <div className="reveal-text pt-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-[#e8b86d] hover:gap-3 transition-all duration-300 text-sm font-semibold"
              >
                Discover more <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Right Image */}
          <div className="relative">
            <div
              ref={imageRef}
              className="relative rounded-3xl overflow-hidden shadow-2xl"
              style={{ aspectRatio: "4/5" }}
            >
              <img
                src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=85"
                alt="Cafe interior"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="bg-black/40 backdrop-blur-md rounded-xl p-4 border border-white/10">
                  <p className="text-white text-sm font-semibold">Est. 2020</p>
                  <p className="text-[#a89070] text-xs mt-1">Jaipur's hidden gem</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}