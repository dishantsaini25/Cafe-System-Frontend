"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Heart, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const CATS = [
  { id:1, name:"Luci",  role:"The Sleepy Queen",    desc:"Specializes in napping in the most inconvenient places.", img:"/cat1.jpg", color:"from-purple-500/20" },
  { id:2, name:"Simba", role:"The Chaos Agent",      desc:"Will steal your heart (and maybe your sandwich).",       img:"/cat4.jpg", color:"from-orange-500/20" },
  { id:3, name:"Milo",  role:"The Gentle Giant",     desc:"Loves slow blinks and warm laps. A true gentleman.",     img:"/cat2.jpg", color:"from-blue-500/20"   },
  { id:4, name:"Bella", role:"The Social Butterfly", desc:"The first to greet you with a loud purr and a head-butt.",img:"/cat3.jpg", color:"from-pink-500/20"   },
];

/* Single card — used in both mobile marquee and desktop grid */
function CatCard({ cat }) {
  return (
    <div className="cat-card group relative rounded-[32px] overflow-hidden bg-white/[0.03] border border-white/10 hover:border-[#E68A4D]/50 hover:shadow-[0_0_30px_rgba(230,138,77,0.15)] transition-all duration-500 flex-shrink-0">
      <div className="relative h-72 overflow-hidden">
        <Image src={cat.img} alt={cat.name}
          fill
          sizes="(max-width: 768px) 72vw, (max-width: 1024px) 320px, 280px"
          loading="lazy"
          className="object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0908] via-transparent to-transparent" />
        <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 text-white group-hover:text-red-400 transition-colors">
          <Heart size={18} className="group-hover:fill-current transition-all" />
        </div>
      </div>
      <div className="p-6 relative">
        <div className={`absolute -top-12 left-0 w-full h-24 bg-gradient-to-b ${cat.color} to-transparent pointer-events-none`} />
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-2xl font-bold text-[#F5E8D8]">{cat.name}</h3>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#E68A4D] bg-[#E68A4D]/10 px-2 py-1 rounded">
            {cat.role.split(" ")[0]}
          </span>
        </div>
        <p className="text-[#E68A4D] text-sm font-medium mb-3">{cat.role}</p>
        <p className="text-gray-400 text-sm leading-relaxed">{cat.desc}</p>
      </div>
    </div>
  );
}

export default function MeetResidents() {
  const sectionRef = useRef(null);

  /* Desktop grid entrance animation only */
  useGSAP(() => {
    gsap.from(".residents-title", {
      opacity:0, y:50, duration:1,
      scrollTrigger:{ trigger:sectionRef.current, start:"top 80%" },
    });
    /* Only animate cards on desktop grid — mobile uses CSS marquee */
    gsap.from(".lg\\:grid .cat-card", {
      opacity:0, y:80, scale:0.85, stagger:0.1, duration:1, ease:"back.out(1.7)",
      scrollTrigger:{ trigger:sectionRef.current, start:"top 70%" },
    });
  }, { scope:sectionRef });

  /* Duplicate items for seamless CSS marquee loop */
  const allCats = [...CATS, ...CATS];

  return (
    <section id="residents" ref={sectionRef} className="relative py-28 bg-[#0B0908] overflow-hidden">
      {/* ambient glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-[#E68A4D] rounded-full blur-[120px]" />
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-purple-600 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
        {/* heading */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-xs font-bold tracking-widest uppercase mb-4 residents-title">
            <Sparkles size={14} /> The Fluffy Hosts
          </div>
          <h2 className="residents-title text-5xl md:text-7xl font-bold text-[#F5E8D8] mt-4"
            style={{ fontFamily:"var(--font-playfair,serif)" }}>
            Meet Our <span className="text-[#E68A4D]">Residents</span>
          </h2>
          <p className="residents-title text-gray-400 mt-6 max-w-2xl mx-auto text-lg leading-relaxed">
            Our cats aren't just residents; they are the heart and soul of Beanstalk.
            Each one has a unique personality waiting to be discovered.
          </p>
        </div>
      </div>

      {/* ── MOBILE: pure-CSS infinite marquee ── */}
      {/* overflow-hidden on section already clips it */}
      <div className="block lg:hidden">
        {/* Edge fades so first/last card don't hard-clip */}
        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none"
            style={{ background:"linear-gradient(to right,#0B0908,transparent)" }} />
          <div className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none"
            style={{ background:"linear-gradient(to left,#0B0908,transparent)" }} />

          {/* marquee track — doubled items for seamless loop */}
          <div className="marquee-track flex gap-5 px-5"
            style={{ animation:"marqueeScroll 28s linear infinite", width:"max-content" }}>
            {allCats.map((cat, i) => (
              <div key={i} style={{ width:"72vw", maxWidth:"320px", flexShrink:0 }}>
                <CatCard cat={cat} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── DESKTOP: normal 4-col grid ── */}
      <div className="hidden lg:grid grid-cols-4 gap-8 max-w-7xl mx-auto px-10">
        {CATS.map(cat => (
          <CatCard key={cat.id} cat={cat} />
        ))}
      </div>

      {/* CSS keyframe for marquee */}
      <style jsx>{`
        @keyframes marqueeScroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-track:hover,
        .marquee-track:focus-within {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
