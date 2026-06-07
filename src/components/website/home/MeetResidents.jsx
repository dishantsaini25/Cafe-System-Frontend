"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Heart, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const CATS = [
  { id:1, name:"Luci",  role:"The Sleepy Queen",    desc:"Specializes in napping in the most inconvenient places.", img:"/cat1.jpg", color:"from-purple-500/20" },
  { id:2, name:"Simba", role:"The Chaos Agent",      desc:"Will steal your heart (and maybe your sandwich).",       img:"/cat4.jpg", color:"from-orange-500/20" },
  { id:3, name:"Milo",  role:"The Gentle Giant",     desc:"Loves slow blinks and warm laps. A true gentleman.",     img:"/cat2.jpg", color:"from-blue-500/20"   },
  { id:4, name:"Bella", role:"The Social Butterfly", desc:"The first to greet you with a loud purr and a head-butt.", img:"/cat3.jpg", color:"from-pink-500/20"  },
];

export default function MeetResidents() {
  const sectionRef   = useRef(null);
  const wrapperRef   = useRef(null);

  useGSAP(() => {
    gsap.from(".residents-title", {
      opacity:0, y:50, duration:1,
      scrollTrigger:{ trigger:sectionRef.current, start:"top 80%" },
    });
    gsap.from(".cat-card", {
      opacity:0, y:80, scale:0.85, stagger:0.1, duration:1, ease:"back.out(1.7)",
      scrollTrigger:{ trigger:wrapperRef.current, start:"top 80%" },
    });

    /* mobile auto-scroll */
    const mm = gsap.matchMedia();
    mm.add("(max-width: 1023px)", () => {
      const cards = gsap.utils.toArray(".cat-card");
      if (!cards.length) return;
      const cardWidth = (cards[0].offsetWidth || 300) + 24;
      const totalWidth = cards.length * cardWidth;
      const loop = gsap.to(wrapperRef.current, {
        x:-totalWidth, duration:18, ease:"none", repeat:-1,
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
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-[#E68A4D] rounded-full blur-[120px]" />
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-purple-600 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-xs font-bold tracking-widest uppercase mb-4 residents-title">
            <Sparkles size={14}/> The Fluffy Hosts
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

        <div ref={wrapperRef}
          className="flex gap-6 overflow-x-hidden lg:grid lg:grid-cols-4 lg:gap-8">
          {CATS.map(cat => (
            <div key={cat.id}
              className="cat-card group relative flex-shrink-0 min-w-[82vw] sm:min-w-[44vw] lg:min-w-0 rounded-[32px] overflow-hidden bg-white/[0.03] border border-white/10 hover:border-[#E68A4D]/50 hover:shadow-[0_0_30px_rgba(230,138,77,0.15)] transition-all duration-500">
              <div className="relative h-72 overflow-hidden">
                <img src={cat.img} alt={cat.name}
                  loading="lazy" decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"/>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0908] via-transparent to-transparent" />
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 text-white group-hover:text-red-400 transition-colors">
                  <Heart size={18} className="group-hover:fill-current transition-all"/>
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
          ))}
        </div>
      </div>
    </section>
  );
}
