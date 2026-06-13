"use client";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, MapPin, Star, Coffee, Volume2, VolumeX, PawPrint, Wifi, Moon, Heart } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// Only the first image is eager-loaded; rest are lazy
const IMAGES = Array.from({ length: 8 }, (_, i) => `/${i + 1}.jpeg`);

export default function HeroSection() {
  const sectionRef   = useRef(null);
  const videoRef     = useRef(null);
  const rightBlockRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [currentImg, setCurrentImg] = useState(0);
  const [videoLoaded, setVideoLoaded] = useState(false);

  /* ── image cycler — starts AFTER component mounts, not on SSR ── */
  useEffect(() => {
    const id = setInterval(() => setCurrentImg(p => (p + 1) % 8), 3000);
    return () => clearInterval(id);
  }, []);

  /* ── GSAP entrance ── */
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      gsap.from(".hero-badge",    { y:-30, opacity:0, duration:0.7, ease:"power3.out" });
      gsap.from(".float-line",    { x:-50, opacity:0, stagger:0.18, duration:0.9, ease:"power4.out" });
      gsap.from(".hero-subtitle", { opacity:0, y:20, delay:0.55, duration:0.9 });
      gsap.from(".hero-cta",      { opacity:0, y:20, delay:0.8, stagger:0.08, duration:0.7 });
      gsap.from(".visual-block",  { opacity:0, x:40, scale:0.92, duration:1.1, delay:0.35, ease:"power3.out" });
    });
    mm.add("(max-width: 1023px)", () => {
      gsap.from(".float-line",    { y:30, opacity:0, stagger:0.15, duration:0.8, ease:"power3.out" });
      gsap.from(".hero-subtitle", { opacity:0, y:15, delay:0.4, duration:0.8 });
      gsap.from(".hero-cta",      { opacity:0, y:15, delay:0.6, stagger:0.08, duration:0.6 });
    });

    /* parallax — only if video is in view */
    if (videoRef.current) {
      gsap.to(videoRef.current, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.5,
        },
      });
    }
  }, { scope: sectionRef });

  /* ── 3D tilt (desktop only) ── */
  const handleMove = (e) => {
    if (window.innerWidth < 1024) return;
    const block = rightBlockRef.current;
    if (!block) return;
    const rect = block.getBoundingClientRect();
    const rotateY = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const rotateX = ((e.clientY - rect.top)  / rect.height - 0.5) * -10;
    gsap.to(block, { rotateX, rotateY, duration:0.5, transformPerspective:1000, ease:"power2.out" });
  };
  const resetTilt = () => gsap.to(rightBlockRef.current, { rotateX:0, rotateY:0, duration:0.8, ease:"power3.out" });

  return (
    <section ref={sectionRef}
      className="relative min-h-screen overflow-hidden bg-[#0B0908] pt-24 pb-16 lg:pt-32 lg:pb-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(230,138,77,0.12),transparent_40%)]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-start w-full">

          {/* LEFT: text */}
          <div className="lg:col-span-5 space-y-6 mt-10 lg:mt-0">
            <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-sm font-semibold">
              <PawPrint size={14} /> Jaipur's First Cat Café
            </div>
            <h1 className="hero-title mt-6 text-5xl md:text-6xl xl:text-7xl font-bold leading-[1.1] text-[#F5E8D8]">
              <span className="float-line block">Coffee</span>
              <span className="float-line block">Tastes Better</span>
              <span className="float-line block text-[#E68A4D]">With Cats Around.</span>
            </h1>
            <p className="hero-subtitle mt-6 max-w-md text-base md:text-lg text-[#cbb8a3] leading-relaxed">
              Beanstalk Café is Jaipur's first cat café — a cozy space where
              specialty coffee, comfort food and resident cats come together.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/menu"
                className="hero-cta inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#E68A4D] text-black font-bold hover:scale-105 transition shadow-lg shadow-[#E68A4D]/20 text-sm">
                <Coffee size={18}/> Explore Menu <ArrowRight size={16}/>
              </Link>
              <Link href="/#contact"
                className="hero-cta inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/15 text-white backdrop-blur-lg hover:bg-white/5 transition text-sm">
                <MapPin size={18}/> Visit Café
              </Link>
            </div>
          </div>

          {/* RIGHT: media block */}
          <div className="visual-block relative lg:col-span-7 mt-10 lg:mt-0"
            ref={rightBlockRef}
            onMouseMove={handleMove}
            onMouseLeave={resetTilt}
            style={{ transformStyle:"preserve-3d" }}>
            <div className="absolute -inset-4 rounded-[40px] bg-[#E68A4D]/10 blur-3xl" />

            <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-4 h-auto lg:h-[420px]">
              {/* Video */}
              <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl h-[300px] md:h-[400px] lg:h-full">
                {/* Low-quality poster so there's something visible immediately */}
                <video
                  ref={videoRef}
                  src="/main.mp4"
                  autoPlay loop muted={isMuted} playsInline
                  /* preload metadata only — avoids downloading the full file on load */
                  preload="metadata"
                  poster="/1.jpeg"
                  onCanPlay={() => setVideoLoaded(true)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <button onClick={() => setIsMuted(m => !m)}
                  className="absolute bottom-4 right-4 bg-black/40 border border-white/10 rounded-full p-2 backdrop-blur-md">
                  {isMuted ? <VolumeX size={16} className="text-white"/> : <Volume2 size={16} className="text-white"/>}
                </button>
              </div>

              {/* Image slideshow — desktop only, images lazy after first */}
              <div className="hidden lg:block relative rounded-3xl overflow-hidden border border-white/10 bg-white/5 shadow-2xl">
                <div className="relative w-full h-full">
                  {IMAGES.map((img, idx) => (
                    <div key={idx}
                      className={`absolute inset-0 transition-opacity duration-1000 ${currentImg === idx ? "opacity-100" : "opacity-0"}`}>
                      <Image
                        src={img}
                        alt={`Beanstalk Cat ${idx + 1}`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 350px"
                        priority={idx === 0}
                        loading={idx === 0 ? undefined : "lazy"}
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 text-white">
                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Resident</p>
                        <p className="text-xs font-medium">Cat #{idx + 1}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {/* progress bar */}
                <div className="absolute bottom-0 left-0 h-1 bg-[#E68A4D] transition-all duration-[3000ms] ease-linear"
                  style={{ width:`${((currentImg + 1) / 8) * 100}%` }} />
              </div>
            </div>

            {/* floating badges */}
            <div className="absolute -top-6 -right-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-3 shadow-xl animate-bounce-slow">
              <div className="flex items-center gap-2 text-white">
                <Star size={14} fill="#E68A4D" className="text-[#E68A4D]"/>
                <span className="text-sm font-bold">4.9 Rating</span>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 bg-[#E68A4D] rounded-2xl px-5 py-3 text-black font-bold shadow-xl animate-bounce-slow" style={{ animationDelay:"0.5s" }}>
              🐾 Meet Our Cats
            </div>
          </div>
        </div>

        {/* info chips */}
        <div className="mt-20 flex flex-wrap justify-center lg:justify-start gap-3">
          {[
            { text:"Resident Cats",    icon:<Heart size={12}/> },
            { text:"Signature Coffee", icon:<Coffee size={12}/> },
            { text:"10:00 AM - 11:30 PM", icon:<Moon size={12}/> },
            { text:"Gandhi Path",      icon:<MapPin size={12}/> },
            { text:"Pet Friendly",     icon:<PawPrint size={12}/> },
            { text:"Quiet Zone",       icon:<Heart size={12}/> },
            { text:"Free WiFi",        icon:<Wifi size={12}/> },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 border border-white/5 bg-white/[0.03] rounded-xl px-4 py-2 backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/20 transition-all">
              <span className="text-[#E68A4D]">{item.icon}</span>
              <p className="text-[11px] text-[#F5E8D8]/70 font-medium">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .animate-bounce-slow { animation: bounceSlow 4s ease-in-out infinite; }
        @keyframes bounceSlow {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-12px); }
        }
      `}</style>
    </section>
  );
}
