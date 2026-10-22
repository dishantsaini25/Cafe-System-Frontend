"use client";
/**
 * ExperienceSection — "The Beanstalk Experience"
 *
 * PART A — Fizzi-style PINNED SCROLLYTELLING
 *   Section is pinned for 400vh of scroll.
 *   A large floating cat/cup emoji sits centre-right.
 *   On scroll, 4 text "frames" fade-in-out in sequence (like Fizzi's flavor frames).
 *   The cat emoji subtly rotates + scales with each frame.
 *   Background tint shifts colour per frame.
 *
 * PART B — Layered parallax image grid (3 images at different speeds)
 */
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FRAMES = [
  {
    emoji: "☕",
    label: "01 / 04",
    title: "The Perfect Cup",
    body: "Single-origin beans from Coorg, extracted at exactly 93°C. Each cup is pulled by hand, every shot a ritual. Not a routine.",
    accent: "#d4622a",
    catEmoji: "😸",
    rotation: -8,
  },
  {
    emoji: "🌿",
    label: "02 / 04",
    title: "Grade-A Matcha",
    body: "Ceremonial-grade matcha whisked to a silky foam. Earthy, grassy, calming. Paired with our resident tabby, Mochi.",
    accent: "#3a6b46",
    catEmoji: "😻",
    rotation: 6,
  },
  {
    emoji: "🧁",
    label: "03 / 04",
    title: "Baked Every Morning",
    body: "Cat-ear shortbread, paw-print waffles, Basque cheesecake. Our pastry chef wakes at 5am so you don't have to.",
    accent: "#c9922a",
    catEmoji: "😺",
    rotation: -4,
  },
  {
    emoji: "🐾",
    label: "04 / 04",
    title: "12 Resident Cats",
    body: "Luna, Mochi, Biscuit, Chai — each a rescue, each unique. They decide where they sit. You're just their guest today.",
    accent: "#8b5e3c",
    catEmoji: "🙀",
    rotation: 10,
  },
];

/* ── layered parallax images ─────────────────────────────────────────────── */
const PARALLAX_IMGS = [
  { src:"https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=900&q=85", alt:"Luna resting", caption:"Meet Luna", speed:0, cls:"col-span-2 row-span-2" },
  { src:"https://images.unsplash.com/photo-1577368211130-4bbd0181ddf0?w=800&q=80", alt:"Dalgona coffee", caption:"Craft Drinks", speed:-16 },
  { src:"https://images.unsplash.com/photo-1586671267731-da2cf3ceeb80?w=700&q=80", alt:"Cozy corner cat", caption:"Cozy Corners", speed:-28 },
];

export default function ExperienceSection() {
  const sectionRef   = useRef(null);
  const pinnedRef    = useRef(null);
  const frameRefs    = useRef([]);
  const catRef       = useRef(null);
  const bgRef        = useRef(null);
  const headingRef   = useRef(null);
  const imgRefs      = useRef([]);
  const parallaxRef  = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {

      /* ── heading entrance ── */
      gsap.fromTo(headingRef.current,
        { opacity:0, y:50 },
        { opacity:1, y:0, duration:1, ease:"power3.out",
          scrollTrigger:{ trigger:headingRef.current, start:"top 85%", toggleActions:"play none none reverse" } });

      /* ── PINNED SCROLLYTELLING ── */
      const totalPanels = FRAMES.length;
      const pinDistance = window.innerHeight * (totalPanels + 0.5);

      ScrollTrigger.create({
        trigger: pinnedRef.current,
        start: "top top",
        end: `+=${pinDistance}`,
        pin: true,
        anticipatePin: 1,
      });

      /* hide all frames initially */
      gsap.set(frameRefs.current, { opacity:0, y:40 });
      gsap.set(frameRefs.current[0], { opacity:1, y:0 });

      FRAMES.forEach((frame, i) => {
        const start = `+=${i * window.innerHeight}`;
        const end   = `+=${(i + 1) * window.innerHeight}`;

        /* show this frame */
        if (i > 0) {
          ScrollTrigger.create({
            trigger: pinnedRef.current,
            start, end,
            onEnter: () => {
              gsap.to(frameRefs.current[i - 1], { opacity:0, y:-40, duration:0.5, ease:"power2.in" });
              gsap.fromTo(frameRefs.current[i], { opacity:0, y:40 }, { opacity:1, y:0, duration:0.6, ease:"power2.out" });
            },
            onEnterBack: () => {
              gsap.to(frameRefs.current[i], { opacity:0, y:40, duration:0.4 });
              gsap.fromTo(frameRefs.current[i - 1], { opacity:0, y:-40 }, { opacity:1, y:0, duration:0.5 });
            },
          });
        }

        /* rotate/scale cat per frame */
        ScrollTrigger.create({
          trigger: pinnedRef.current,
          start, end,
          onEnter:() => {
            gsap.to(catRef.current, {
              rotation: frame.rotation,
              scale: 1 + i * 0.06,
              duration: 0.8,
              ease: "back.out(1.4)",
            });
            gsap.to(bgRef.current, {
              background: `radial-gradient(ellipse 80% 70% at 75% 50%,${frame.accent}18,transparent)`,
              duration: 1,
            });
          },
          onEnterBack:() => {
            const prev = FRAMES[i - 1] || FRAMES[0];
            gsap.to(catRef.current, { rotation:prev.rotation, scale:1 + (i-1)*0.06, duration:0.7 });
          },
        });
      });

      /* ── PARALLAX GRID ── */
      imgRefs.current.forEach((img, i) => {
        if (!img) return;
        gsap.fromTo(img,
          { opacity:0, scale:1.1, y:30 },
          { opacity:1, scale:1, y:0, duration:1.1, delay:i*0.15, ease:"power3.out",
            scrollTrigger:{ trigger:parallaxRef.current, start:"top 78%", toggleActions:"play none none reverse" } });

        const spd = PARALLAX_IMGS[i].speed;
        if (spd !== 0) {
          gsap.to(img, {
            yPercent:spd, ease:"none",
            scrollTrigger:{ trigger:parallaxRef.current, start:"top bottom", end:"bottom top", scrub:1.6 },
          });
        }
      });

    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef}>
      {/* section heading */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-16">
        <p style={{ color:"#c9922a", fontSize:11, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", textAlign:"center", marginBottom:20 }}>
          The Beanstalk Experience
        </p>
        <h2 ref={headingRef}
          className="text-center"
          style={{
            fontFamily:"var(--font-playfair,serif)",
            fontSize:"clamp(2.6rem,5.5vw,5rem)",
            fontWeight:700, lineHeight:1.08, color:"#f5efe6",
          }}>
          Every moment,{" "}
          <span style={{
            background:"linear-gradient(135deg,#e8b86d,#f08050,#c9922a)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
          }}>crafted for you.</span>
        </h2>
      </div>

      {/* ── PINNED ZONE ── */}
      <div ref={pinnedRef}
        className="relative overflow-hidden"
        style={{ height:"100vh" }}>

        {/* dynamic background tint */}
        <div ref={bgRef} className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{ background:`radial-gradient(ellipse 80% 70% at 75% 50%,${FRAMES[0].accent}18,transparent)` }}/>

        {/* large floating cat — centre of section */}
        <div ref={catRef}
          className="absolute select-none pointer-events-none will-change-transform"
          style={{
            right:"8%", top:"50%", transform:"translateY(-50%) rotate(-8deg)",
            animation:"expCatFloat 7s ease-in-out infinite",
          }}>
          <span style={{ fontSize:"clamp(120px,18vw,220px)", lineHeight:1, filter:"drop-shadow(0 40px 80px rgba(212,98,42,0.45))" }}>
            🐱
          </span>
        </div>

        {/* text frames — stacked, each toggles */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full">
            <div className="max-w-lg relative" style={{ minHeight:280 }}>
              {FRAMES.map((f, i) => (
                <div key={f.label}
                  ref={el => { frameRefs.current[i] = el; }}
                  className="absolute inset-0 will-change-transform"
                  style={{ opacity: i === 0 ? 1 : 0 }}>
                  <p style={{ color:f.accent, fontSize:11, fontWeight:700, letterSpacing:"0.3em", textTransform:"uppercase", marginBottom:20 }}>
                    {f.label} — {f.emoji}
                  </p>
                  <h3 style={{
                    fontFamily:"var(--font-playfair,serif)",
                    fontSize:"clamp(2rem,4.5vw,3.8rem)",
                    fontWeight:700, lineHeight:1.1, color:"#f5efe6", marginBottom:20,
                  }}>
                    {f.title}
                  </h3>
                  <p style={{ color:"#a89070", fontSize:"clamp(0.95rem,1.7vw,1.1rem)", lineHeight:1.85, maxWidth:420 }}>
                    {f.body}
                  </p>
                </div>
              ))}
            </div>

            {/* progress dots */}
            <div className="flex gap-2 mt-8 absolute bottom-8 left-5 sm:left-8 lg:left-12">
              {FRAMES.map((_, i) => (
                <div key={i} className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                  style={{ background: i === 0 ? "#c9922a" : "rgba(201,146,42,0.25)" }}/>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── LAYERED PARALLAX GRID ── */}
      <div ref={parallaxRef} className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-24">
        <div className="grid grid-cols-3 grid-rows-2 gap-4 sm:gap-5"
          style={{ minHeight:"clamp(360px,55vw,640px)" }}>

          {/* large: col 1-2, row 1-2 */}
          <div className="col-span-3 sm:col-span-2 row-span-2 relative overflow-hidden rounded-3xl"
            style={{ border:"1px solid rgba(201,146,42,0.12)" }}>
            <img ref={el=>{imgRefs.current[0]=el;}}
              src={PARALLAX_IMGS[0].src} alt={PARALLAX_IMGS[0].alt}
              className="w-full h-full object-cover will-change-transform"/>
            <div className="absolute inset-0" style={{ background:"linear-gradient(to top,rgba(10,6,3,0.7),transparent)" }}/>
            <div className="absolute bottom-5 left-5">
              <p style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"#c9922a" }}>{PARALLAX_IMGS[0].caption}</p>
            </div>
          </div>

          {/* medium */}
          <div className="col-span-3 sm:col-span-1 row-span-1 relative overflow-hidden rounded-3xl"
            style={{ border:"1px solid rgba(201,146,42,0.12)" }}>
            <img ref={el=>{imgRefs.current[1]=el;}}
              src={PARALLAX_IMGS[1].src} alt={PARALLAX_IMGS[1].alt}
              className="w-full h-full object-cover will-change-transform"/>
            <div className="absolute inset-0" style={{ background:"linear-gradient(to top,rgba(10,6,3,0.6),transparent)" }}/>
            <p className="absolute bottom-3 left-4" style={{ fontSize:11, fontWeight:600, color:"#f5efe6" }}>{PARALLAX_IMGS[1].caption}</p>
          </div>

          {/* small */}
          <div className="col-span-3 sm:col-span-1 row-span-1 relative overflow-hidden rounded-3xl"
            style={{ border:"1px solid rgba(201,146,42,0.12)" }}>
            <img ref={el=>{imgRefs.current[2]=el;}}
              src={PARALLAX_IMGS[2].src} alt={PARALLAX_IMGS[2].alt}
              className="w-full h-full object-cover will-change-transform"/>
            <div className="absolute inset-0" style={{ background:"linear-gradient(to top,rgba(10,6,3,0.6),transparent)" }}/>
            <p className="absolute bottom-3 left-4" style={{ fontSize:11, fontWeight:600, color:"#f5efe6" }}>{PARALLAX_IMGS[2].caption}</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes expCatFloat {
          0%,100%{transform:translateY(-50%) rotate(-8deg) scale(1)}
          50%{transform:translateY(calc(-50% - 20px)) rotate(4deg) scale(1.04)}
        }
      `}</style>
    </section>
  );
}
