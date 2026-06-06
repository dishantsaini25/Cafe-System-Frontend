"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const images = [
  "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600&q=85",
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=85",
  "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=85",
  "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600&q=85",
  "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=85",
];

export default function GallerySection() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      
      gsap.fromTo(gridRef.current?.querySelectorAll(".gallery-item"),
        { opacity: 0, y: 50, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        }
      );

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 bg-[#0a0603]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        
        {/* Heading */}
        <div className="text-center mb-12">
          <p className="text-[#c9922a] text-[11px] font-bold tracking-[0.3em] uppercase mb-4">
            Moments Captured
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6]"
            style={{ fontFamily: "var(--font-playfair, serif)" }}>
            Life at our café
          </h2>
        </div>

        {/* Gallery Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
        >
          {images.map((img, i) => (
            <div
              key={i}
              className="gallery-item relative group overflow-hidden rounded-2xl cursor-pointer"
              style={{ aspectRatio: "1/1" }}
            >
              <img
                src={img}
                alt={`Gallery ${i + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-white text-sm font-semibold">View</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}