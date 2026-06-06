"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MapPin, Clock, Heart } from "lucide-react";
import Link from "next/link";
import HeroSection from "@/components/website/home/HeroSection";
import MeetResidents from "@/components/website/home/MeetResidents";
import TheExperience from "@/components/website/home/TheSoul";
import InstaReels from "@/components/website/home/InstaReels";
import VisualMenu from "@/components/website/home/VisualMenu";
import ContactFooter from "@/components/website/home/ContactFooter";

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
       <MeetResidents />
        <TheExperience />
         <InstaReels />
         <VisualMenu />
<ContactFooter />
    

    </div>
  );
}