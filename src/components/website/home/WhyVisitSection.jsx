"use client";
/**
 * WhyVisitSection — Fizzi-style stagger cards
 * · Big watermark number behind each card
 * · Cards animate: opacity:0 + y:80 + scale:0.93 → natural, staggered 0.13s
 * · On hover: card lifts + accent glow intensifies
 * · Heading lines draw in from blur
 * · Decorative line draws left→right
 */
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  { n:"01", icon:"🐱", title:"12 Resident Cats", body:"Persians, Ragdolls, Maine Coons — all rescued, all loved. Each has a name, a story, and a favourite nap spot.", accent:"#d4622a" },
  { n:"02", icon:"☕", title:"Artisan Coffee",   body:"Single-origin beans from Coorg & Chikmagalur. Cold brew, pour-over, flat white — every cup pulled to order.", accent:"#c9922a" },
  { n:"03", icon:"🧁", title:"Homemade Bites",   body:"Cat-ear cookies, paw waffles, Basque cheesecake — our pastry chef bakes everything fresh every morning.", accent:"#3a6b46" },
  { n:"04", icon:"✨", title:"Cozy Atmosphere",  body:"Amber lighting, lo-fi beats, cat toys scattered just right — a space for deep focus or soft conversations.", accent:"#c9922a" },
];

export default function WhyVisitSection() {
  const sectionRef = useRef(null);
  const headRef    = useRef(null);
  const lineRef    = useRef(null);
  const cardRefs   = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {

      /* heading */
      gsap.fromTo(headRef.current?.querySelectorAll(".h-line"),
        { opacity:0, y:60, filter:"blur(8px)" },
        { opacity:1, y:0, filter:"blur(0px)", duration:1, stagger:0.14, ease:"power3.out",
          scrollTrigger:{ trigger:headRef.current, start:"top 84%", toggleActions:"play none none reverse" } });

      /* line draw */
      gsap.fromTo(lineRef.current,
        { scaleX:0, transformOrigin:"left center" },
        { scaleX:1, duration:1.4, ease:"power3.inOut",
          scrollTrigger:{ trigger:lineRef.current, start:"top 90%", toggleActions:"play none none reverse" } });

      /* cards stagger */
      gsap.fromTo(cardRefs.current,
        { opacity:0, y:80, scale:0.93, filter:"blur(4px)" },
        { opacity:1, y:0, scale:1, filter:"blur(0px)", duration:0.9, stagger:0.13, ease:"power3.out",
          scrollTrigger:{ trigger:cardRefs.current[0], start:"top 82%", toggleActions:"play none none reverse" } });

      /* watermark numbers */
      cardRefs.current.forEach(card => {
        if (!card) return;
        gsap.fromTo(card.querySelector(".wm"),
          { opacity:0, y:30 },
          { opacity:1, y:0, duration:1, ease:"power2.out",
            scrollTrigger:{ trigger:card, start:"top 78%", toggleActions:"play none none reverse" } });
      });

    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-28 lg:py-40 overflow-hidden">
      {/* ambient */}
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background:"radial-gradient(circle,rgba(212,98,42,0.07),transparent)", filter:"blur(100px)" }}/>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* heading */}
        <div ref={headRef} className="mb-6">
          <p className="h-line" style={{ color:"#c9922a", fontSize:11, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", marginBottom:22 }}>
            Why Visit Beanstalk?
          </p>
          <h2 className="h-line" style={{ fontFamily:"var(--font-playfair,serif)", fontSize:"clamp(2.4rem,5.5vw,4.8rem)", fontWeight:700, lineHeight:1.08, color:"#f5efe6" }}>
            Four reasons to
          </h2>
          <h2 className="h-line mb-8" style={{
            fontFamily:"var(--font-playfair,serif)", fontSize:"clamp(2.4rem,5.5vw,4.8rem)", fontWeight:700, lineHeight:1.08,
            background:"linear-gradient(135deg,#e8b86d,#f08050,#c9922a)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
          }}>
            fall in love.
          </h2>
        </div>

        {/* line */}
        <div ref={lineRef} className="h-px mb-16"
          style={{ background:"linear-gradient(90deg,rgba(201,146,42,0.35),transparent)" }}/>

        {/* cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CARDS.map((c, i) => (
            <div key={c.n}
              ref={el => { cardRefs.current[i] = el; }}
              className="relative overflow-hidden rounded-3xl p-7 group cursor-default transition-all duration-300"
              style={{
                background:"linear-gradient(145deg,rgba(61,32,9,0.5),rgba(26,15,5,0.75))",
                border:"1px solid rgba(201,146,42,0.14)",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-10px)";
                e.currentTarget.style.boxShadow = `0 24px 60px ${c.accent}22`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "";
                e.currentTarget.style.boxShadow = "";
              }}>

              {/* watermark number */}
              <div className="wm absolute -bottom-3 -right-2 select-none pointer-events-none"
                style={{ fontFamily:"var(--font-playfair,serif)", fontSize:"clamp(80px,12vw,110px)", fontWeight:900, lineHeight:1, color:`${c.accent}12`, opacity:0 }}>
                {c.n}
              </div>

              <div className="relative z-10">
                <span style={{ fontSize:44, marginBottom:22, display:"block" }}>{c.icon}</span>
                <p style={{ fontSize:10, fontWeight:700, letterSpacing:"0.25em", textTransform:"uppercase", color:c.accent, marginBottom:14 }}>{c.n}</p>
                <h3 style={{ fontFamily:"var(--font-playfair,serif)", fontSize:"clamp(1.1rem,2vw,1.3rem)", fontWeight:700, color:"#f5efe6", marginBottom:12, lineHeight:1.3 }}>
                  {c.title}
                </h3>
                <p style={{ fontSize:"clamp(13px,1.4vw,14px)", color:"#a89070", lineHeight:1.85 }}>{c.body}</p>
              </div>

              {/* hover glow */}
              <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background:`radial-gradient(circle at 50% 0%,${c.accent}18,transparent 70%)` }}/>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
