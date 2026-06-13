"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ShoppingBag, Coffee, Cake, Pizza } from "lucide-react";

const MENU_DATA = {
  coffee: {
    icon: <Coffee size={20} />,
    items: [
      { name:"Strawberry Shake",  desc:"Creamy strawberry milkshake topped with whipped cream.",                      img:"/dish1.jpg" },
      { name:"Kitkat Shake",      desc:"Indulge in this creamy and chocolaty KitKat shake!",                          img:"/dish2.jpg" },
      { name:"Cappuccino",        desc:"Rich espresso balanced with smooth steamed milk and thick velvety foam.",      img:"/dish3.jpg" },
      { name:"Mint Mojito",       desc:"A refreshing blend of fresh muddled mint, zesty lime and sparkling soda.",    img:"/dish4.jpg" },
    ],
  },
  desserts: {
    icon: <Cake size={20} />,
    items: [
      { name:"Chocolate Brownie", desc:"Classic Fudge Brownie: rich, dense chocolate cake with a gooey center.",      img:"/dish5.jpg" },
      { name:"Chocolate Lava",    desc:"Warm chocolate cake with a rich, oozing molten center.",                       img:"/dish6.jpg" },
      { name:"Tiramisu Cloud",    desc:"Light, espresso-soaked ladyfingers layered with mascarpone mousse.",           img:"/dish7.jpg" },
      { name:"Macaron Tower",     desc:"A stunning crisp pyramid of delicate, colorful French macarons.",              img:"/dish8.jpg" },
    ],
  },
  savory: {
    icon: <Pizza size={20} />,
    items: [
      { name:"Alfredo Pasta",        desc:"Rich, creamy fettuccine tossed in a velvety parmesan and garlic butter sauce.", img:"/dish9.jpg"  },
      { name:"Cheese Momos",         desc:"Steamed dumplings packed with gooey melted cheese blend and fresh herbs.",      img:"/dish10.jpg" },
      { name:"Double Decker Burger", desc:"Juicy grilled patty topped with melted cheese and signature sauce.",            img:"/dish11.jpg" },
      { name:"Cheesy Pizza",         desc:"Freshly baked crust topped with rich tomato sauce and melted mozzarella.",      img:"/dish12.jpg" },
    ],
  },
};

/* Single menu card */
function MenuItem({ item, index }) {
  return (
    <div className="menu-item group relative rounded-[28px] overflow-hidden bg-white/[0.03] border border-white/10 hover:border-[#E68A4D]/50 hover:-translate-y-2 transition-all duration-500 flex-shrink-0">
      <div className="relative h-56 sm:h-64 overflow-hidden">
        <Image src={item.img} alt={item.name}
          fill
          sizes="(max-width: 768px) 75vw, (max-width: 1024px) 300px, 250px"
          priority={index === 0}
          loading={index === 0 ? undefined : "lazy"}
          className="object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0908] via-transparent to-transparent" />
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-[#F5E8D8] mb-1.5">{item.name}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
        <div className="mt-5 flex justify-between items-center">
          <div className="text-[#E68A4D] text-xs font-bold uppercase tracking-widest">Specialty</div>
          <button className="p-2 rounded-full bg-white/5 hover:bg-[#E68A4D] hover:text-black transition-all text-white">
            <ShoppingBag size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VisualMenu() {
  const [activeTab, setActiveTab] = useState("coffee");
  const containerRef = useRef(null);

  /* Animate cards when tab changes — desktop only */
  useGSAP(() => {
    gsap.fromTo(".menu-item",
      { opacity:0, y:24, scale:0.94 },
      { opacity:1, y:0, scale:1, stagger:0.07, duration:0.5, ease:"power3.out" });
  }, { dependencies:[activeTab], scope:containerRef });

  const items    = MENU_DATA[activeTab].items;
  /* Duplicate for seamless CSS marquee on mobile */
  const allItems = [...items, ...items];

  return (
    <section id="menu" className="relative py-28 bg-[#0B0908] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-xs font-bold tracking-widest uppercase mb-4">
            <ShoppingBag size={14} /> Sips & Bites
          </div>
          <h2 className="text-5xl md:text-7xl font-bold text-[#F5E8D8]"
            style={{ fontFamily:"var(--font-playfair,serif)" }}>
            Our <span className="text-[#E68A4D]">Curated Menu</span>
          </h2>
        </div>

        {/* category tabs */}
        <div className="flex justify-center gap-3 mb-16 flex-wrap">
          {Object.entries(MENU_DATA).map(([cat, data]) => (
            <button key={cat} onClick={() => setActiveTab(cat)}
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full transition-all duration-300 font-semibold text-sm ${
                activeTab === cat
                  ? "bg-[#E68A4D] text-black shadow-lg shadow-[#E68A4D]/30 scale-105"
                  : "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10"
              }`}>
              {data.icon}
              <span className="capitalize">{cat}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── MOBILE: pure-CSS infinite marquee ── */}
      <div ref={containerRef} className="block lg:hidden">
        <div className="relative">
          {/* edge fades */}
          <div className="absolute left-0 top-0 bottom-0 w-10 z-10 pointer-events-none"
            style={{ background:"linear-gradient(to right,#0B0908,transparent)" }} />
          <div className="absolute right-0 top-0 bottom-0 w-10 z-10 pointer-events-none"
            style={{ background:"linear-gradient(to left,#0B0908,transparent)" }} />

          {/* marquee track */}
          <div key={activeTab}
            className="menu-marquee-track flex gap-5 px-5"
            style={{ animation:"menuMarquee 26s linear infinite", width:"max-content" }}>
            {allItems.map((item, i) => (
              <div key={i} style={{ width:"75vw", maxWidth:"300px", flexShrink:0 }}>
                <MenuItem item={item} index={i < 4 ? i : i - 4} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── DESKTOP: 4-col grid ── */}
      <div ref={containerRef} className="hidden lg:grid grid-cols-4 gap-8 max-w-7xl mx-auto px-10">
        {items.map((item, i) => (
          <MenuItem key={i} item={item} index={i} />
        ))}
      </div>

      <style jsx>{`
        @keyframes menuMarquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .menu-marquee-track:hover,
        .menu-marquee-track:focus-within {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
