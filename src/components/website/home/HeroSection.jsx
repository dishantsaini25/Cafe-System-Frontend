"use client";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  MapPin,
  Star,
  Coffee,
  Volume2,
  VolumeX,
  PawPrint,
  Wifi,
  Moon,
  Heart
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const rightBlockRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [currentImg, setCurrentImg] = useState(1);

  const images = Array.from({ length: 8 }, (_, i) => `/${i + 1}.jpeg`);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImg((prev) => (prev >= 8 ? 1 : prev + 1));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useGSAP(() => {
    let mm = gsap.matchMedia();

    mm.add({
      isDesktop: "(min-width: 1024px)",
      isMobile: "(max-width: 1023px)",
    }, (context) => {
      const { isDesktop } = context.conditions;

      if (isDesktop) {
        gsap.from(".hero-badge", {
          y: -30, opacity: 0, duration: 0.8, ease: "power3.out",
        });

        gsap.from(".float-line", {
          x: -60, 
          opacity: 0, 
          stagger: 0.2, 
          duration: 1, 
          ease: "power4.out",
        });

        gsap.from(".hero-subtitle", {
          opacity: 0, y: 20, delay: 0.6, duration: 1,
        });

        gsap.from(".hero-cta", {
          opacity: 0, y: 20, delay: 0.9, stagger: 0.1, duration: 0.8,
        });

        gsap.from(".visual-block", {
          opacity: 0, x: 50, scale: 0.9, duration: 1.2, delay: 0.4, ease: "power3.out",
        });
      }
    });

    gsap.to(videoRef.current, {
      yPercent: 10,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }, { scope: sectionRef });

  const handleMove = (e) => {
    const block = rightBlockRef.current;
    if (!block) return;
    const rect = block.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 10;
    const rotateX = ((y / rect.height) - 0.5) * -10;
    gsap.to(block, {
      rotateX, rotateY, duration: 0.5,
      transformPerspective: 1000, ease: "power2.out",
    });
  };

  const resetTilt = () => {
    gsap.to(rightBlockRef.current, {
      rotateX: 0, rotateY: 0, duration: 0.8, ease: "power3.out",
    });
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden bg-[#0B0908] pt-24 pb-16 lg:pt-32 lg:pb-20" 
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(230,138,77,0.12),transparent_40%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.03),transparent_40%)]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-start w-full">
          
          <div className="lg:col-span-5 space-y-6 mt-10 lg:mt-0">
            <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-sm font-semibold">
              <PawPrint size={14} />
              Jaipur's First Cat Café
            </div>

            <h1 className="hero-title mt-6 text-5xl md:text-6xl xl:text-7xl font-bold leading-[1.1] text-[#F5E8D8]">
              <span className="float-line block">Coffee</span>
              <span className="float-line block">Tastes Better</span>
              <span className="float-line block text-[#E68A4D]">With Cats Around.</span>
            </h1>

            <p className="hero-subtitle mt-6 max-w-md text-base md:text-lg text-[#cbb8a3] leading-relaxed">
              Beanstalk Café is Jaipur's first cat café — a cozy space where
              specialty coffee, comfort food and resident cats come together
              for an unforgettable experience.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/menu"
                className="hero-cta inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#E68A4D] text-black font-bold hover:scale-105 transition shadow-lg shadow-[#E68A4D]/20 text-sm"
              >
                <Coffee size={18} /> Explore Menu <ArrowRight size={16} />
              </Link>
              <Link
                href="/contact"
                className="hero-cta inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/15 text-white backdrop-blur-lg hover:bg-white/5 transition text-sm"
              >
                <MapPin size={18} /> Visit Café
              </Link>
            </div>
          </div>

          <div 
            className="visual-block relative lg:col-span-7 mt-10 lg:mt-0"
            ref={rightBlockRef}
            onMouseMove={handleMove}
            onMouseLeave={resetTilt}
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="absolute -inset-4 rounded-[40px] bg-[#E68A4D]/10 blur-3xl" />

            {/* Changed grid-cols to grid-cols-1 on mobile and grid-cols-2 on desktop */}
            <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-4 h-auto lg:h-[420px]">
              <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl h-[300px] md:h-[400px] lg:h-full">
                <video
                  ref={videoRef}
                  src="/main.mp4"
                  autoPlay loop muted={isMuted} playsInline
                  className="w-full h-full object-cover transition duration-700 hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="absolute bottom-4 right-4 bg-black/40 border border-white/10 rounded-full p-2 backdrop-blur-md"
                >
                  {isMuted ? <VolumeX size={16} className="text-white" /> : <Volume2 size={16} className="text-white" />}
                </button>
              </div>

              {/* HIDDEN ON MOBILE, SHOWN ON DESKTOP */}
              <div className="hidden lg:block relative rounded-3xl overflow-hidden border border-white/10 bg-white/5 shadow-2xl">
                <div className="relative w-full h-full">
                  {images.map((img, idx) => (
                    <div
                      key={idx}
                      className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                        currentImg === idx + 1 ? "opacity-100 scale-100" : "opacity-0 scale-110"
                      }`}
                    >
                      <img src={img} alt={`Cat ${idx + 1}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 text-white">
                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Resident</p>
                        <p className="text-xs font-medium">Cat #{idx + 1}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="absolute bottom-0 left-0 h-1 bg-[#E68A4D] transition-all duration-[3000ms] linear" 
                     style={{ width: `${(currentImg / 8) * 100}%` }} />
              </div>
            </div>

            <div className="absolute -top-6 -right-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-3 shadow-xl animate-bounce-slow">
              <div className="flex items-center gap-2 text-white">
                <Star size={14} fill="#E68A4D" className="text-[#E68A4D]" />
                <span className="text-sm font-bold">4.9 Rating</span>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-6 bg-[#E68A4D] rounded-2xl px-5 py-3 text-black font-bold shadow-xl animate-bounce-slow" style={{ animationDelay: '0.5s' }}>
              🐾 Meet Our Cats
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-wrap justify-center lg:justify-start gap-3">
          {[
            { text: "Resident Cats", icon: <Heart size={12} /> },
            { text: "Signature Coffee", icon: <Coffee size={12} /> },
            { text: "10:00 AM - 11:30 AM", icon: <Moon size={12} /> },
            { text: "Gandhi Path", icon: <MapPin size={12} /> },
            { text: "Pet Friendly", icon: <PawPrint size={12} /> },
            { text: "Quiet Zone", icon: <Heart size={12} /> },
            { text: "Free WiFi", icon: <Wifi size={12} /> },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 border border-white/5 bg-white/[0.03] rounded-xl px-4 py-2 backdrop-blur-sm transition-all hover:bg-white/[0.08] hover:border-white/20">
              <span className="text-[#E68A4D]">{item.icon}</span>
              <p className="text-[11px] text-[#F5E8D8]/70 font-medium">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .animate-bounce-slow {
          animation: bounceSlow 4s ease-in-out infinite;
        }
        @keyframes bounceSlow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
      `}</style>
    </section>
  );
}