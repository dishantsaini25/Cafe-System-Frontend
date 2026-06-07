"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Heart, Play } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const InstagramIcon = ({ size=14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="3"/>
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
  </svg>
);

const REELS = [
  { id:1, video:"/reel1.mp4", poster:"/1.jpeg",  likes:"10.2k", url:"https://www.instagram.com/reel/DYBlW3vhLIH/" },
  { id:2, video:"/reel2.mp4", poster:"/2.jpeg",  likes:"850",   url:"https://www.instagram.com/reel/DWrHCzEjRi9/" },
  { id:3, video:"/reel3.mp4", poster:"/3.jpeg",  likes:"12.1k", url:"https://www.instagram.com/reel/DWadFnSEdUF/" },
  { id:4, video:"/reel4.mp4", poster:"/4.jpeg",  likes:"11.5k", url:"https://www.instagram.com/reel/DWRVk3HSnk5/" },
  { id:5, video:"/reel5.mp4", poster:"/5.jpeg",  likes:"59.2k", url:"https://www.instagram.com/reel/DWEgWhXE1io/" },
  { id:6, video:"/reel6.mp4", poster:"/6.jpeg",  likes:"30.1k", url:"https://www.instagram.com/reel/DRhDhiXEnZe/" },
];

/* Each card loads video ONLY when the user hovers/taps — saves huge bandwidth */
function ReelCard({ reel }) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);

  const handleEnter = () => {
    setPlaying(true);
    videoRef.current?.play().catch(() => {});
  };
  const handleLeave = () => {
    setPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <a href={reel.url} target="_blank" rel="noopener noreferrer"
      className="reel-card group relative flex-shrink-0 min-w-[75vw] sm:min-w-[38vw] lg:min-w-0 aspect-[9/16] rounded-2xl overflow-hidden border border-white/10 bg-black"
      onMouseEnter={handleEnter} onMouseLeave={handleLeave}
      onTouchStart={handleEnter} onTouchEnd={handleLeave}>

      {/* poster image — always shown, no video download until hover */}
      <img
        src={reel.poster}
        alt={`Reel ${reel.id}`}
        loading="lazy"
        decoding="async"
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${playing ? "opacity-0" : "opacity-100"}`}
      />

      {/* video — lazy loaded, only src set after user interaction */}
      {playing && (
        <video
          ref={videoRef}
          src={reel.video}
          muted loop playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

      {/* play icon overlay when not playing */}
      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-black/40 border border-white/20 flex items-center justify-center backdrop-blur-sm">
            <Play size={20} className="text-white ml-1" fill="white"/>
          </div>
        </div>
      )}

      <div className="absolute bottom-4 left-4 flex items-center gap-1 text-white text-xs font-medium">
        <Heart size={12} className="fill-red-500 text-red-500"/>
        <span>{reel.likes}</span>
      </div>
    </a>
  );
}

export default function InstaReels() {
  const sectionRef   = useRef(null);
  const wrapperRef   = useRef(null);

  useGSAP(() => {
    gsap.from(".insta-header", {
      opacity:0, y:30, duration:1,
      scrollTrigger:{ trigger:sectionRef.current, start:"top 80%" },
    });
    gsap.from(".reel-card", {
      opacity:0, y:50, stagger:0.08, duration:0.8,
      scrollTrigger:{ trigger:wrapperRef.current, start:"top 85%" },
    });

    /* mobile auto-scroll */
    const mm = gsap.matchMedia();
    mm.add("(max-width: 1023px)", () => {
      const cards = gsap.utils.toArray(".reel-card");
      if (!cards.length) return;
      const cardWidth = (cards[0].offsetWidth || 300) + 16;
      const totalWidth = cards.length * cardWidth;
      const loop = gsap.to(wrapperRef.current, {
        x: -totalWidth, duration:24, ease:"none", repeat:-1,
        onRepeat: () => gsap.set(wrapperRef.current, { x:0 }),
      });
      const el = wrapperRef.current;
      const pause = () => loop.pause();
      const play  = () => loop.play();
      el.addEventListener("mouseenter", pause);
      el.addEventListener("mouseleave", play);
      el.addEventListener("touchstart", pause, { passive:true });
      el.addEventListener("touchend",   play,  { passive:true });
    });
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="relative py-28 bg-[#0B0908] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="text-left">
            <div className="insta-header inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-xs font-bold tracking-widest uppercase mb-4">
              <InstagramIcon size={14}/> Social Feed
            </div>
            <h2 className="insta-header text-5xl md:text-7xl font-bold text-[#F5E8D8]"
              style={{ fontFamily:"var(--font-playfair,serif)" }}>
              Capture the <span className="text-[#E68A4D]">Vibe</span>
            </h2>
          </div>
          <Link href="https://instagram.com/beanstalk.__" target="_blank"
            className="px-8 py-4 bg-gradient-to-r from-[#E68A4D] to-[#f08050] text-black font-bold rounded-full hover:scale-105 transition-all shadow-lg">
            Follow Us @beanstalk.__
          </Link>
        </div>

        <div ref={wrapperRef}
          className="flex gap-4 overflow-x-hidden lg:grid lg:grid-cols-6 lg:gap-4">
          {REELS.map(reel => <ReelCard key={reel.id} reel={reel}/>)}
        </div>
      </div>
    </section>
  );
}
