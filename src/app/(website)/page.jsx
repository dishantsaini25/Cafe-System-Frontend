/**
 * Home Page  —  Beanstalk Cat Café
 *
 * Sections (in order):
 *  1. HeroSection       — parallax image + Framer Motion text entrance
 *  2. AboutSection      — two-column, GSAP scroll reveal
 *  3. ExperienceSection — layered parallax stack + pinned horizontal slider
 *  4. GallerySection    — pinned horizontal gallery strip
 *  5. WhyVisitSection   — 4 stagger cards
 *  6. FooterSection     — CTA + footer
 *
 * All GSAP ScrollTrigger animations are encapsulated inside each section.
 * Lenis smooth scroll is handled by the parent layout.
 */

import HeroSection      from "@/components/website/home/HeroSection";
import AboutSection     from "@/components/website/home/AboutSection";
import ExperienceSection from "@/components/website/home/ExperienceSection";
import GallerySection   from "@/components/website/home/GallerySection";
import WhyVisitSection  from "@/components/website/home/WhyVisitSection";
import FooterSection    from "@/components/website/home/FooterSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <ExperienceSection />
      <GallerySection />
      <WhyVisitSection />
      <FooterSection />
    </>
  );
}
