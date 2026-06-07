"use client";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ShoppingBag, Coffee, Cake, Pizza } from "lucide-react";

const MENU_DATA = {
  coffee: {
    title:"Signature Brews", icon:<Coffee size={20}/>,
    items:[
      { name:"Strawberry Shake",  desc:"Creamy strawberry milkshake topped with whipped cream",                      img:"/dish1.jpg" },
      { name:"Kitkat Shake",      desc:"Indulge in this creamy and chocolaty KitKat shake!",                          img:"/dish2.jpg" },
      { name:"Cappuccino",        desc:"Rich espresso balanced with smooth steamed milk and a thick layer of foam.",   img:"/dish3.jpg" },
      { name:"Mint Mojito",       desc:"A refreshing blend of fresh muddled mint, zesty lime, and sparkling soda.",   img:"/dish4.jpg" },
    ],
  },
  desserts: {
    title:"Sweet Treats", icon:<Cake size={20}/>,
    items:[
      { name:"Chocolate Brownie", desc:"Classic Fudge Brownie: Rich, dense chocolate cake with a gooey center",      img:"/dish5.jpg" },
      { name:"Chocolate Lava",    desc:"Warm chocolate cake with a rich, oozing molten center.",                      img:"/dish6.jpg" },
      { name:"Tiramisu Cloud",    desc:"Light, espresso-soaked ladyfingers layered with mascarpone mousse.",          img:"/dish7.jpg" },
      { name:"Macaron Tower",     desc:"A stunning, crisp pyramid of delicate, colorful French macarons",             img:"/dish8.jpg" },
    ],
  },
  savory: {
    title:"Gourmet Bites", icon:<Pizza size={20}/>,
    items:[
      { name:"Alfredo Pasta",        desc:"Rich, creamy fettuccine tossed in a velvety parmesan and garlic butter sauce.", img:"/dish9.jpg"  },
      { name:"Cheese Momos",         desc:"Steamed dumplings packed with a gooey, melted cheese blend and fresh herbs.",   img:"/dish10.jpg" },
      { name:"Double Decker Burger", desc:"Juicy grilled patty topped with melted cheese and signature sauce.",             img:"/dish11.jpg" },
      { name:"Cheesy Pizza",         desc:"Freshly baked crust topped with rich tomato sauce and melted mozzarella.",       img:"/dish12.jpg" },
    ],
  },
};

export default function VisualMenu() {
  const [activeTab, setActiveTab] = useState("coffee");
  const containerRef = useRef(null);
  const wrapperRef   = useRef(null);

  /* animate on tab change */
  useGSAP(() => {
    gsap.fromTo(".menu-item",
      { opacity:0, y:30, scale:0.92 },
      { opacity:1, y:0, scale:1, stagger:0.08, duration:0.55, ease:"power3.out" });
  }, { dependencies:[activeTab], scope:containerRef });

  /* mobile auto-scroll — recreate when tab changes */
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(max-width: 1023px)", () => {
      const cards = gsap.utils.toArray(".menu-item");
      if (!cards.length) return;
      const cardWidth = (cards[0].offsetWidth || 300) + 24;
      const totalWidth = cards.length * cardWidth;
      const loop = gsap.to(wrapperRef.current, {
        x:-totalWidth, duration:22, ease:"none", repeat:-1,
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
  }, { dependencies:[activeTab], scope:containerRef });

  const items = MENU_DATA[activeTab].items;

  return (
    <section className="relative py-28 bg-[#0B0908] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E68A4D]/30 bg-[#E68A4D]/10 text-[#E68A4D] text-xs font-bold tracking-widest uppercase mb-4">
            <ShoppingBag size={14}/> Sips & Bites
          </div>
          <h2 className="text-5xl md:text-7xl font-bold text-[#F5E8D8]"
            style={{ fontFamily:"var(--font-playfair,serif)" }}>
            Our <span className="text-[#E68A4D]">Curated Menu</span>
          </h2>
        </div>

        {/* tabs */}
        <div className="flex justify-center gap-4 mb-16">
          {Object.keys(MENU_DATA).map(cat => (
            <button key={cat} onClick={() => setActiveTab(cat)}
              className={`flex items-center gap-3 px-6 py-3 rounded-full transition-all duration-400 font-semibold text-sm ${
                activeTab===cat
                  ? "bg-[#E68A4D] text-black scale-105 shadow-lg shadow-[#E68A4D]/30"
                  : "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10"
              }`}>
              {MENU_DATA[cat].icon}
              <span className="capitalize">{cat}</span>
            </button>
          ))}
        </div>

        {/* grid / slider */}
        <div ref={containerRef} className="relative overflow-hidden lg:overflow-visible">
          <div ref={wrapperRef}
            className="flex gap-6 lg:grid lg:grid-cols-4 lg:gap-8">
            {items.map((item, i) => (
              <div key={i}
                className="menu-item group relative flex-shrink-0 min-w-[82vw] sm:min-w-[44vw] lg:min-w-0 rounded-[32px] overflow-hidden bg-white/[0.03] border border-white/10 hover:border-[#E68A4D]/50 hover:-translate-y-2 transition-all duration-500">
                <div className="relative h-64 overflow-hidden">
                  <img src={item.img} alt={item.name}
                    /* only first visible image eager, rest lazy */
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"/>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0908] via-transparent to-transparent" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#F5E8D8] mb-2">{item.name}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                  <div className="mt-6 flex justify-between items-center">
                    <div className="text-[#E68A4D] text-xs font-bold uppercase tracking-widest">Specialty</div>
                    <button className="p-2 rounded-full bg-white/5 hover:bg-[#E68A4D] hover:text-black transition-all text-white">
                      <ShoppingBag size={16}/>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
