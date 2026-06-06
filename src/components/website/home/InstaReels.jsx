"use client";
import { useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Heart } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// Custom Instagram Icon to solve the build error
const InstagramIcon = ({ size = 14 }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className="inline-block"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37C16 10.5 15.35 10 14.5 10H9.5C8.65 10 8 10.5 8 11.37C8 12.24 8.65 13 9.5 13H14.5C15.35 13 16 12.24 16 11.37Z"></path>
    <line x1="12" y1="2" x2="12" y2="4"></line>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const REELS = [
  { id: 1, video: "/reel1.mp4", likes: "10.2k", url: "https://www.instagram.com/reel/DYBlW3vhLIH/" },
  { id: 2, video: "/reel2.mp4", likes: "850", url: "https://www.instagram.com/reel/DWrHCzEjRi9/" },
  { id: 3, video: "/reel3.mp4", likes: "12.1k", url: "https://www.instagram.com/reel/DWadFnSEdUF/" },
  { id: 4, video: "/reel4.mp4", likes: "11.5k", url: "https://www.instagram.com/reel/DWRVk3HSnk5/" },
  { id: 5, video: "/reel5.mp4", likes: "59.2k", url: "https://www.instagram.com/reel/DWEgWhXE1io/" },
  { id: 6, video: "/reel6.mp4", likes: "30.1k", url: "https://www.instagram.com/reel/DRhDhiXEnZe/" },
];

export default function InstaReels() {
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);

  useGSAP(() => {
    // 1. Header Animation
    gsap.from(".insta-header", {
      opacity: 0,
      y: 30,
      duration: 1,
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 80%",
      },
    });

    // 2. Desktop Grid Entrance Animation
    gsap.from(".reel-card", {
      opacity: 0,
      y: 50,
      stagger: 0.1,
      duration: 1,
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 80%",
      },
    });

    // 3. AUTOMATIC SLIDER LOGIC (Mobile Only)
    let mm = gsap.matchMedia();
    mm.add({
      isMobile: "(max-width: 1023px)",
    }, () => {
      const cards = gsap.utils.toArray(".reel-card");
      if (cards.length === 0) return;

      const cardWidth = cards[0].offsetWidth + 16; // width + gap
      const totalWidth = cards.length * cardWidth;

      const loop = gsap.to(wrapperRef.current, {
        x: -totalWidth,
        duration: 20, // Slow and elegant
        ease: "none",
        repeat: -1,
        onRepeat: () => {
          gsap.set(wrapperRef.current, { x: 0 });
        },
      });

      wrapperRef.current.addEventListener("mouseenter", () => loop.pause());
      wrapperRef.current.addEventListener("mouseleave", () => loop.play());
      wrapperRef.current.addEventListener("touchstart", () => loop.pause());
      wrapperRef.current.addEventListener("touchend", () => loop.play());
    });
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative py-28 bg-[#0B0908] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="text-left">
            <div className="insta-header inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-xs font-bold tracking-widest uppercase mb-4">
              <InstagramIcon size={14} /> Social Feed
            </div>
            <h2 className="insta-header text-5xl md:text-7xl font-bold text-[#F5E8D8]" style={{ fontFamily: "var(--font-playfair, serif)" }}>
              Capture the <span className="text-[#E68A4D]">Vibe</span>
            </h2>
          </div>
          <Link 
            href="https://instagram.com/beanstalk.__" 
            target="_blank" 
            className="px-8 py-4 bg-gradient-to-r from-[#E68A4D] to-[#f08050] text-black font-bold rounded-full hover:scale-105 transition-all shadow-lg"
          >
            Follow Us @beanstalk.__
          </Link>
        </div>

        {/* Slider/Grid Container */}
        <div 
          ref={containerRef} 
          className="relative overflow-hidden lg:overflow-visible"
        >
          {/* Wrapper for automatic movement on mobile */}
          <div 
            ref={wrapperRef} 
            className="flex gap-4 lg:grid lg:grid-cols-6 lg:gap-4"
          >
            {REELS.map((reel) => (
              <a 
                key={reel.id} 
                href={reel.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="reel-card group relative min-w-[80vw] sm:min-w-[40vw] lg:min-w-0 aspect-[9/16] rounded-2xl overflow-hidden border border-white/10 bg-white/5 cursor-pointer block"
              >
                <video 
                  src={reel.video} 
                  muted 
                  loop 
                  onMouseEnter={(e) => e.currentTarget.play()} 
                  onMouseLeave={(e) => {
                    e.currentTarget.pause();
                    e.currentTarget.currentTime = 0;
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                
                <div className="absolute bottom-4 left-4 flex items-center gap-1 text-white text-xs font-medium">
                  <Heart size={12} className="fill-red-500 text-red-500" />
                  <span>{reel.likes}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}