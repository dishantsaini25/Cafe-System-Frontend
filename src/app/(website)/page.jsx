/**
 * Home Page — Beanstalk Cat Café
 * Sections are dynamically imported so their JS + assets
 * are only downloaded when the browser is about to render them.
 */
"use client";
import dynamic from "next/dynamic";
import HeroSection from "@/components/website/home/HeroSection";

/* Sections below the fold — code-split + lazy loaded */
const MeetResidents  = dynamic(() => import("@/components/website/home/MeetResidents"),  { ssr:false });
const TheExperience  = dynamic(() => import("@/components/website/home/TheSoul"),        { ssr:false });
const InstaReels     = dynamic(() => import("@/components/website/home/InstaReels"),     { ssr:false });
const VisualMenu     = dynamic(() => import("@/components/website/home/VisualMenu"),     { ssr:false });
const ContactFooter  = dynamic(() => import("@/components/website/home/ContactFooter"),  { ssr:false });

export default function HomePage() {
  return (
    <div className="relative bg-[#0a0603]">
      {/* Hero is SSR'd for fast LCP */}
      <HeroSection />

      {/* Below-fold sections are lazily hydrated */}
      <MeetResidents />
      <TheExperience />
      <InstaReels />
      <VisualMenu />
      <ContactFooter />
    </div>
  );
}
