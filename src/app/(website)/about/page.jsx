"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Heart, Coffee, Users } from "lucide-react";
import Link from "next/link";

const CATS = [
  { name: "Luna", breed: "Scottish Fold", age: "3 yrs", emoji: "😺", personality: "Loves cuddles & matcha smells" },
  { name: "Mochi", breed: "Ragdoll", age: "2 yrs", emoji: "😸", personality: "The café's official taste-tester" },
  { name: "Biscuit", breed: "British Shorthair", age: "5 yrs", emoji: "😻", personality: "Resident senior, wisest of all" },
  { name: "Pepper", breed: "Domestic", age: "1 yr", emoji: "🐱", personality: "Energetic & chases cup lids" },
  { name: "Chai", breed: "Maine Coon", age: "4 yrs", emoji: "😾", personality: "Judges your latte art silently" },
  { name: "Waffles", breed: "Siamese", age: "3 yrs", emoji: "🙀", personality: "Talks through the morning rush" },
];

const TIMELINE = [
  { year: "2019", title: "The Dream Begins", desc: "Priya and Arjun, two cat-obsessed coffee lovers, conceived a space where café culture meets feline warmth." },
  { year: "2020", title: "Beanstalk Opens", desc: "4 rescue cats, one espresso machine, and a tiny corner on MI Road. The community fell in love immediately." },
  { year: "2021", title: "Growing Family", desc: "8 cats, 200+ daily visitors. We expanded to the full floor and built the lounge you see today." },
  { year: "2023", title: "12 Cats & Counting", desc: "Today 12 resident cats call Beanstalk home alongside a community of regulars who do too." },
];

function ParallaxImage({ src, alt }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-50, 50]);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-3xl" style={{ height: "480px" }}>
      <motion.img style={{ y }} src={src} alt={alt} className="w-full object-cover" style={{ height: "130%", marginTop: "-15%" }} />
      <div className="absolute inset-0 rounded-3xl" style={{ border: "1px solid rgba(201,146,42,0.2)" }} />
    </div>
  );
}

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative pt-32 pb-24 overflow-hidden text-center">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full blur-[150px] opacity-15"
            style={{ background: "radial-gradient(ellipse, #d4622a, #c9922a, transparent)" }} />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
            <span className="text-xs font-bold text-[#c9922a] tracking-[0.25em] uppercase mb-5 block">Our Story</span>
            <h1 className="ws-heading text-6xl sm:text-8xl text-[#f5efe6] mb-6">
              Born from love.
              <br />
              <span className="ws-gradient-text">Brewed with heart.</span>
            </h1>
            <p className="text-[#a89070] text-xl max-w-xl mx-auto leading-relaxed">
              What started as a dream between two friends became Jaipur's most beloved cat café.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story */}
      <section className="ws-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9 }}
            >
              <span className="text-xs font-bold text-[#c9922a] tracking-[0.25em] uppercase mb-4 block">Who We Are</span>
              <h2 className="ws-heading text-5xl text-[#f5efe6] mb-8">
                A safe space for<br />
                <span className="ws-gradient-text">humans & cats.</span>
              </h2>
              <div className="space-y-5 text-[#a89070] leading-relaxed text-base">
                <p>Nestled on MI Road, Beanstalk is more than a place for coffee. The moment a purring cat settles on your lap, the world slows down.</p>
                <p>We partner with local shelters, giving rescue cats a forever home and guests the joy of genuine feline company. Every cat here has a name and a story.</p>
                <p>Our menu is crafted with the same intention — locally sourced ingredients, recipes tested obsessively, every cup made like it's for a friend.</p>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-10">
                {[
                  { icon: <Coffee size={18} />, num: "50+", label: "Menu items" },
                  { icon: <Heart size={18} />, num: "12", label: "Resident cats" },
                  { icon: <Users size={18} />, num: "10k+", label: "Happy guests" },
                ].map((s) => (
                  <div key={s.label} className="ws-card p-5 text-center">
                    <div className="text-[#c9922a] flex justify-center mb-2">{s.icon}</div>
                    <p className="ws-heading text-2xl text-[#f5efe6]">{s.num}</p>
                    <p className="text-xs text-[#7c4a1e] mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.9 }}>
              <ParallaxImage src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80" alt="Beanstalk interior" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="ws-section relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[160px] opacity-8"
            style={{ background: "radial-gradient(circle, #c9922a, transparent)" }} />
        </div>
        <div className="max-w-4xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <span className="text-xs font-bold text-[#c9922a] tracking-[0.25em] uppercase mb-4 block">Our Journey</span>
            <h2 className="ws-heading text-5xl text-[#f5efe6]">From dream to reality</h2>
          </motion.div>

          <div className="relative">
            <div className="absolute left-6 sm:left-1/2 top-0 bottom-0 w-px" style={{ background: "linear-gradient(to bottom, transparent, #c9922a40, transparent)" }} />
            <div className="space-y-14">
              {TIMELINE.map((item, i) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.8 }}
                  className={`relative flex flex-col sm:flex-row items-start gap-8 ${i % 2 === 0 ? "sm:flex-row-reverse" : ""}`}
                >
                  <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full mt-2 z-10"
                    style={{ background: "#c9922a", boxShadow: "0 0 20px rgba(201,146,42,0.5)" }} />
                  <div className="sm:w-[calc(50%-2rem)] pl-10 sm:pl-0">
                    <div className="ws-card-elevated p-6">
                      <span className="ws-heading text-4xl ws-gradient-text block mb-1">{item.year}</span>
                      <h3 className="font-bold text-[#f5efe6] text-lg mb-2">{item.title}</h3>
                      <p className="text-[#a89070] text-sm leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                  <div className="hidden sm:block sm:w-[calc(50%-2rem)]" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cats */}
      <section className="ws-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <span className="text-xs font-bold text-[#c9922a] tracking-[0.25em] uppercase mb-4 block">The Residents</span>
            <h2 className="ws-heading text-5xl text-[#f5efe6]">Meet our <span className="ws-gradient-text">fur family</span></h2>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATS.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                whileHover={{ y: -10, scale: 1.04 }}
                className="ws-card-elevated p-5 text-center cursor-default"
              >
                <motion.span animate={{ rotate: [0, -8, 8, 0] }} transition={{ repeat: Infinity, duration: 4, delay: i * 0.6 }} className="text-5xl block mb-3">
                  {cat.emoji}
                </motion.span>
                <p className="ws-heading text-sm text-[#f5efe6] mb-0.5">{cat.name}</p>
                <p className="text-[9px] text-[#c9922a] font-medium tracking-wider mb-1.5">{cat.breed} · {cat.age}</p>
                <p className="text-[10px] text-[#a89070] leading-relaxed">{cat.personality}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="ws-section relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at center, #3d2009, transparent)" }} />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="text-7xl mb-6">🐾</div>
            <h2 className="ws-heading text-5xl text-[#f5efe6] mb-5">Come meet the family</h2>
            <p className="text-[#a89070] text-lg mb-10">Walk in, scan your table QR, and let our cats pick where you sit.</p>
            <Link href="/table/1" className="ws-btn flex items-center gap-2 no-underline mx-auto w-fit">
              <Coffee size={18} /> Browse Menu
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-[#c9922a]/10 py-10 text-center text-[#3d2009] text-sm">
        Beanstalk Cat Café · Jaipur © 2024
      </footer>
    </div>
  );
}
