"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const items = [
  "☕ Artisan Coffee", "🧁 Fresh Bakes", "✨ Cozy Vibes", 
  "🌿 Premium Tea", "🍰 Daily Specials", "📚 Peaceful Corner",
  "☕ Artisan Coffee", "🧁 Fresh Bakes", "✨ Cozy Vibes", 
  "🌿 Premium Tea", "🍰 Daily Specials", "📚 Peaceful Corner"
];

export default function MarqueeSection() {
  const marqueeRef = useRef(null);

  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;

    const animate = () => {
      gsap.to(marquee, {
        x: "-50%",
        duration: 20,
        repeat: -1,
        ease: "none",
        modifiers: {
          x: (x) => parseFloat(x) % (marquee.scrollWidth / 2) + "px",
        },
      });
    };

    animate();
  }, []);

  return (
    <section className="py-4 overflow-hidden bg-[#0a0603] border-y border-[#c9922a]/10">
      <div ref={marqueeRef} className="flex whitespace-nowrap">
        {items.map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-4 px-8 text-sm font-semibold tracking-wide"
            style={{ color: i % 2 === 0 ? "#c9922a" : "#7c5030" }}
          >
            {item}
            <span className="text-[#c9922a]/30">✦</span>
          </span>
        ))}
      </div>
    </section>
  );
}