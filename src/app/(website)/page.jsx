"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MapPin, Clock, Heart } from "lucide-react";
import Link from "next/link";
import HeroSection from "@/components/website/home/HeroSection";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const containerRef = useRef(null);
  const aboutRef = useRef(null);
  const menuRef = useRef(null);

  useGSAP(() => {
    // About Section Reveal
    gsap.fromTo(
      aboutRef.current?.querySelectorAll(".reveal"),
      { y: 60, opacity: 0, filter: "blur(10px)" },
      {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        stagger: 0.2,
        duration: 1,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: aboutRef.current,
          start: "top 75%",
        },
      }
    );

    // Menu Items Floating Animation
    gsap.fromTo(
      menuRef.current?.querySelectorAll(".menu-card"),
      { opacity: 0, scale: 0.9, y: 50 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: menuRef.current,
          start: "top 70%",
        },
      }
    );
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="relative bg-[#0a0603]">
      {/* INTEGRATED HERO SECTION */}
      <HeroSection />

      {/* ABOUT SECTION (Cat Cafe Focused) */}
      <section ref={aboutRef} className="py-28 bg-[#0a0603] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <p className="reveal text-[#f08050] text-sm tracking-[0.3em] font-bold">THE EXPERIENCE</p>
              <h2 className="reveal text-5xl lg:text-7xl font-bold text-white leading-tight"
                  style={{ fontFamily: "var(--font-playfair, serif)" }}>
                A Sanctuary for <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e8b86d] to-[#f08050]">
                  Cats & Coffee
                </span>
              </h2>
              <p className="reveal text-gray-400 text-lg leading-relaxed">
                Beanstalk is more than a cafe; it's a peaceful escape. Jaipur's first dedicated cat cafe 
                offers a cozy environment where you can sip on artisan brews while befriending our 
                adorable resident cats. 
              </p>
              <p className="reveal text-gray-400 text-lg leading-relaxed">
                Whether you're looking for a quiet place to read, a creative workspace, or just some 
                cat therapy, our fluffy friends are here to welcome you with purrs and cuddles.
              </p>
              <div className="reveal flex gap-8 pt-6">
                <div>
                  <p className="text-4xl font-bold text-white">1st</p>
                  <p className="text-xs text-gray-500 tracking-widest uppercase">Cat Cafe in Jaipur</p>
                </div>
                <div>
                  <p className="text-4xl font-bold text-white">10+</p>
                  <p className="text-xs text-gray-500 tracking-widest uppercase">Happy Cats</p>
                </div>
                <div>
                  <p className="text-4xl font-bold text-white">4.9</p>
                  <p className="text-xs text-gray-500 tracking-widest uppercase">Guest Rating</p>
                </div>
              </div>
            </div>
            <div className="relative reveal">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10" style={{ aspectRatio: "4/5" }}>
                <img
                  src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=85"
                  alt="Cat Cafe Interior"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-white flex items-center gap-3">
                    <Heart className="text-red-400 fill-red-400" size={20} />
                    <p className="text-sm font-medium">Buy cat treats and make a new best friend!</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MENU HIGHLIGHTS */}
      <section ref={menuRef} className="py-28 bg-gradient-to-b from-[#0a0603] to-[#120c07]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-20">
            <p className="text-[#f08050] text-sm tracking-[0.3em] mb-4 font-bold">TREATS</p>
            <h2 className="text-5xl lg:text-7xl font-bold text-white"
                style={{ fontFamily: "var(--font-playfair, serif)" }}>
              Signature Delights
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: "🌈", title: "Rainbow Lattes", desc: "Colorful, creamy, and visually stunning brews.", color: "#f08050" },
              { icon: "🍫", title: "Velvet Chocolate", desc: "Rich dark chocolate with a touch of luxury.", color: "#d4622a" },
              { icon: "🍕", title: "Gourmet Bites", desc: "Artisan pizzas and sandwiches for the perfect pair.", color: "#e8b86d" },
            ].map((item, i) => (
              <div key={i} className="menu-card group relative p-10 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-[#f08050]/50 transition-all duration-500 hover:-translate-y-4">
                <div className="text-6xl mb-6 group-hover:scale-125 transition-transform duration-300 block">{item.icon}</div>
                <h3 className="text-2xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-gray-400 leading-relaxed">{item.desc}</p>
                <div className="absolute bottom-0 left-0 right-0 h-1.5 rounded-b-3xl scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
                     style={{ background: `linear-gradient(90deg, ${item.color}, transparent)` }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="py-28 bg-[#0a0603]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <p className="text-[#f08050] text-sm tracking-[0.3em] font-bold">VISIT US</p>
              <h2 className="text-5xl lg:text-7xl font-bold text-white leading-tight"
                  style={{ fontFamily: "var(--font-playfair, serif)" }}>
                Find Your <br /> Perfect Spot
              </h2>
              <div className="space-y-6">
                <div className="flex gap-5 items-start">
                  <MapPin className="text-[#f08050] mt-1" size={24} />
                  <div>
                    <p className="font-semibold text-white text-lg">Location</p>
                    <p className="text-gray-400">Khasra 61-63, Gandhi Path Road, Near Shehnai Marriage Garden, Lalarpura, Jaipur</p>
                  </div>
                </div>
                <div className="flex gap-5 items-start">
                  <Clock className="text-[#f08050] mt-1" size={24} />
                  <div>
                    <p className="font-semibold text-white text-lg">Opening Hours</p>
                    <p className="text-gray-400">Daily: 10:30 AM — 10:30 PM</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-3xl p-8 border border-white/10 shadow-2xl">
              <h3 className="text-2xl font-bold text-white mb-6">Book Your Visit</h3>
              <form className="space-y-5">
                <input type="text" placeholder="Your Name" className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-[#f08050] transition" />
                <input type="email" placeholder="Your Email" className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-[#f08050] transition" />
                <textarea rows={4} placeholder="Any special requests? (e.g. 'I love ginger cats!')" className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-[#f08050] transition resize-none" />
                <button type="submit" className="w-full py-4 bg-gradient-to-r from-[#d4622a] to-[#f08050] rounded-2xl text-white font-bold hover:scale-[1.02] transition shadow-lg">
                  Request Reservation
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-white/10 bg-[#0a0603]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#f08050] rounded-full flex items-center justify-center text-white text-xl">☕</div>
            <span className="font-bold text-white text-2xl" style={{ fontFamily: "var(--font-playfair, serif)" }}>Beanstalk</span>
            <span className="text-xs text-gray-500 ml-2 bg-white/10 px-2 py-1 rounded">Cat Café · Jaipur</span>
          </div>
          <p className="text-gray-500 text-sm">© 2026 Beanstalk. Crafted for Cat Lovers.</p>
          <div className="flex gap-6 text-gray-500 text-sm">
            <Link href="#" className="hover:text-[#f08050] transition">Instagram</Link>
            <Link href="#" className="hover:text-[#f08050] transition">Zomato</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}