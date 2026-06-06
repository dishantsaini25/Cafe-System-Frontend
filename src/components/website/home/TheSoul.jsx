"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Sparkles, Utensils, Wind, Calendar } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function TheSoul() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  useGSAP(() => {
    // Title animation
    gsap.from(".soul-title", {
      opacity: 0,
      y: 50,
      duration: 1,
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 80%",
      },
    });

    // Content reveal
    gsap.from(".soul-content", {
      opacity: 0,
      x: -50,
      stagger: 0.3,
      duration: 1,
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 70%",
      },
    });

    // Video scale and fade-in effect
    gsap.from(".soul-video-container", {
      scale: 0.9,
      opacity: 0,
      duration: 1.5,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 70%",
      },
    });
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative py-28 bg-[#0B0908] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* LEFT: Cinematic Visuals */}
          <div className="relative soul-video-container">
            <div className="relative rounded-[40px] overflow-hidden border border-white/10 shadow-2xl">
              {/* Video replacing the image */}
              <video 
                ref={videoRef}
                src="/v1.mp4" 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-[600px] object-cover transition-transform duration-700 hover:scale-105"
              />
              
              {/* Gradient Overlay for luxury feel */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0908] via-transparent to-transparent" />
            </div>
            
            {/* Floating Info Card - Stays as a premium touch */}
            <div className="absolute -bottom-10 -right-10 bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl shadow-2xl max-w-[250px] hidden md:block">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="text-[#E68A4D]" size={20} />
                <span className="text-white font-bold">Est. 2025</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Jaipur's newest architectural sanctuary, blending modern luxury with cozy warmth.
              </p>
            </div>
          </div>

          {/* RIGHT: The Story */}
          <div className="space-y-8">
            <div className="soul-content">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-xs font-bold tracking-widest uppercase mb-4">
                <Sparkles size={14} /> Beyond The Purrs
              </div>
              <h2 className="soul-title text-5xl lg:text-6xl font-bold text-[#F5E8D8] leading-tight" style={{ fontFamily: "var(--font-playfair, serif)" }}>
                The Soul of <br />
                <span className="text-[#E68A4D]">Beanstalk</span>
              </h2>
            </div>

            <div className="soul-content space-y-6">
              <p className="text-gray-400 text-lg leading-relaxed">
                Launched in <span className="text-white font-semibold">2025</span>, Beanstalk is more than just a cat café. It is a curated experience where 
                <span className="text-[#E68A4D] font-medium"> gourmet flavors </span>, 
                <span className="text-[#E68A4D] font-medium"> breathtaking views </span>, and 
                <span className="text-[#E68A4D] font-medium"> serene aesthetics </span> converge.
              </p>
              <p className="text-gray-400 text-lg leading-relaxed">
                From our meticulously designed interiors that offer a peaceful escape from Jaipur's hustle, 
                to a menu that celebrates the art of specialty coffee and fine dining—every detail is crafted to soothe your soul.
              </p>
            </div>

            {/* Feature Grid */}
            <div className="soul-content grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
              {[
                { icon: <Utensils size={20} />, title: "Gourmet Menu", desc: "Curated tastes" },
                { icon: <Wind size={20} />, title: "Serene View", desc: "Peaceful escape" },
                { icon: <Sparkles size={20} />, title: "Luxury Vibe", desc: "Aesthetic bliss" },
              ].map((feat, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#E68A4D]/50 transition-all group">
                  <div className="text-[#E68A4D] mb-2 group-hover:scale-110 transition-transform">{feat.icon}</div>
                  <h4 className="text-white font-bold text-sm">{feat.title}</h4>
                  <p className="text-gray-500 text-xs">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}