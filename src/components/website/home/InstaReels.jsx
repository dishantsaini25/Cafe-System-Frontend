"use client";
import { useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Heart } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const InstagramIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="3" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

/* 
  Poster images use local /1.jpeg–/6.jpeg from public folder.
  Instagram thumbnail_url requires an authenticated oEmbed token
  which cannot be fetched client-side without CORS issues.
  The local cafe/cat images serve as the best visual stand-in.
*/
const REELS = [
  { id:1, video:"/reel1.mp4", poster:"/1.jpeg", likes:"10.2k", url:"https://www.instagram.com/reel/DYBlW3vhLIH/" },
  { id:2, video:"/reel2.mp4", poster:"/2.jpeg", likes:"850",   url:"https://www.instagram.com/reel/DWrHCzEjRi9/" },
  { id:3, video:"/reel3.mp4", poster:"/3.jpeg", likes:"12.1k", url:"https://www.instagram.com/reel/DWadFnSEdUF/" },
  { id:4, video:"/reel4.mp4", poster:"/4.jpeg", likes:"11.5k", url:"https://www.instagram.com/reel/DWRVk3HSnk5/" },
  { id:5, video:"/reel5.mp4", poster:"/5.jpeg", likes:"59.2k", url:"https://www.instagram.com/reel/DWEgWhXE1io/" },
  { id:6, video:"/reel6.mp4", poster:"/6.jpeg", likes:"30.1k", url:"https://www.instagram.com/reel/DRhDhiXEnZe/" },
];

/* Duplicated for seamless CSS marquee */
const ALL_REELS = [...REELS, ...REELS];

function ReelCard({ reel }) {
  return (
    <a
      href={reel.url}
      target="_blank"
      rel="noopener noreferrer"
      className="reel-card group relative aspect-[9/16] rounded-2xl overflow-hidden border border-white/10 bg-black block flex-shrink-0"
      style={{ width: "min(72vw, 220px)" }}
    >
      {/* poster image — always visible, no video until hover */}
      <img
        src={reel.poster}
        alt={`Instagram Reel ${reel.id}`}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* video — loaded on hover, plays on hover, pauses on leave */}
      <video
        src={reel.video}
        muted
        loop
        playsInline
        preload="none"          /* no download until hover */
        poster={reel.poster}
        onMouseEnter={e => e.currentTarget.play().catch(() => {})}
        onMouseLeave={e => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }}
        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70 group-hover:opacity-50 transition-opacity" />

      {/* Instagram play overlay */}
      <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover:opacity-0 transition-opacity">
        <div className="w-11 h-11 rounded-full bg-black/50 border border-white/30 flex items-center justify-center backdrop-blur-sm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>

      {/* likes */}
      <div className="absolute bottom-3 left-3 flex items-center gap-1 text-white text-xs font-semibold">
        <Heart size={12} className="fill-red-500 text-red-500" />
        <span>{reel.likes}</span>
      </div>

      {/* Instagram icon top-right */}
      <div className="absolute top-3 right-3 text-white/70 group-hover:text-white transition-colors">
        <InstagramIcon size={16} />
      </div>
    </a>
  );
}

export default function InstaReels() {
  const sectionRef = useRef(null);

  /* Header + desktop grid entrance animation */
  useGSAP(() => {
    gsap.from(".insta-header", {
      opacity: 0, y: 30, duration: 1,
      scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
    });
    /* Desktop only — animate grid cards */
    gsap.from(".lg\\:grid .reel-card", {
      opacity: 0, y: 50, stagger: 0.08, duration: 0.8,
      scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
    });
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="relative py-28 bg-[#0B0908] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="text-left">
            <div className="insta-header inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-xs font-bold tracking-widest uppercase mb-4">
              <InstagramIcon size={14} /> Social Feed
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
      </div>

      {/* ── MOBILE: CSS marquee ── */}
      <div className="block lg:hidden">
        <div className="relative">
          {/* edge fades */}
          <div className="absolute left-0 top-0 bottom-0 w-10 z-10 pointer-events-none"
            style={{ background:"linear-gradient(to right,#0B0908,transparent)" }} />
          <div className="absolute right-0 top-0 bottom-0 w-10 z-10 pointer-events-none"
            style={{ background:"linear-gradient(to left,#0B0908,transparent)" }} />

          {/* track — doubled items */}
          <div className="insta-marquee-track flex gap-4 px-4"
            style={{ animation:"instaMarquee 32s linear infinite", width:"max-content" }}>
            {ALL_REELS.map((reel, i) => (
              <ReelCard key={i} reel={reel} />
            ))}
          </div>
        </div>
      </div>

      {/* ── DESKTOP: 6-col grid ── */}
      <div className="hidden lg:grid grid-cols-6 gap-4 max-w-7xl mx-auto px-10">
        {REELS.map(reel => (
          <ReelCard key={reel.id} reel={reel} />
        ))}
      </div>

      <style jsx>{`
        @keyframes instaMarquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .insta-marquee-track:hover,
        .insta-marquee-track:focus-within {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
