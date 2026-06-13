"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShoppingBag, Calendar, Sparkles } from "lucide-react";
import useCartStore from "@/store/cartStore";

const NAV_LINKS = [
  { href: "#residents", label: "The Residents" },
  { href: "#soul", label: "The Soul" },
  { href: "#menu", label: "Curated Menu" },
  { href: "#reels", label: "The Vibe" },
  { href: "#contact", label: "Visit Us" },
];

export default function Navbar() {
  const navRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { items, toggleCart } = useCartStore();
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);

  // Scroll effect & Section observer
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);

    // Intersection Observer to highlight active section
    const observerOptions = {
      root: null,
      rootMargin: "-40% 0px -50% 0px",
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(`#${entry.target.id}`);
        }
      });
    }, observerOptions);

    const ids = ["residents", "soul", "menu", "reels", "contact"];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      {/* ── Premium Glassmorphic Navbar ── */}
      <nav
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "py-4 bg-[#0B0908]/85 backdrop-blur-xl border-b border-[#E68A4D]/20 shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
            : "py-6 bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
          
          {/* Logo / Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#E68A4D] to-[#f08050] flex items-center justify-center shadow-lg shadow-[#E68A4D]/25 transition-transform group-hover:rotate-6">
                <span className="font-black text-black text-xl">B</span>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-[#F5E8D8] text-xl md:text-2xl tracking-tight leading-none" 
                      style={{ fontFamily: "var(--font-playfair, serif)" }}>
                  Beanstalk
                </span>
                <span className="text-[9px] tracking-[0.2em] uppercase text-[#E68A4D] font-bold mt-1 opacity-90">
                  Cat Café
                </span>
              </div>
            </motion.div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/5 rounded-full p-1.5 backdrop-blur-md">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-colors duration-300 ${
                    isActive ? "text-black" : "text-[#cbb8a3] hover:text-[#F5E8D8]"
                  }`}
                >
                  <span className="relative z-10">{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 bg-[#E68A4D] rounded-full -z-0"
                      transition={{ type: "spring", stiffness: 350, damping: 28 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Actions: Cart, CTA Button & Menu */}
          <div className="flex items-center gap-4">
            
            {/* Cart Icon */}
            {totalItems > 0 && (
              <motion.button
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleCart}
                className="relative p-3 rounded-xl bg-white/5 border border-white/10 text-[#F5E8D8] hover:text-[#E68A4D] hover:border-[#E68A4D]/40 transition-all flex items-center justify-center"
              >
                <ShoppingBag size={18} />
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#E68A4D] text-black text-[10px] font-black flex items-center justify-center shadow-lg shadow-[#E68A4D]/30 animate-pulse">
                  {totalItems}
                </span>
              </motion.button>
            )}

            {/* CTA Book Table */}
            <Link
              href="#contact"
              className="hidden sm:inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold text-[#E68A4D] border border-[#E68A4D]/30 bg-[#E68A4D]/5 hover:bg-[#E68A4D] hover:text-black hover:border-transparent transition-all duration-300 hover:shadow-lg hover:shadow-[#E68A4D]/20 uppercase tracking-widest"
            >
              <Calendar size={14} />
              Book Table
            </Link>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-3 rounded-xl bg-white/5 border border-white/10 text-[#F5E8D8] hover:bg-white/10 transition-all"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* ── MOBILE DRAWER OVERLAY ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 z-[70] w-full max-w-[320px] bg-[#0B0908] border-l border-white/10 p-8 flex flex-col justify-between shadow-2xl"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#E68A4D] flex items-center justify-center text-black font-bold">
                      B
                    </div>
                    <span className="font-bold text-[#F5E8D8] text-lg" style={{ fontFamily: "var(--font-playfair, serif)" }}>
                      Beanstalk
                    </span>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Vertical Links */}
                <div className="flex flex-col gap-6">
                  {NAV_LINKS.map((link, i) => {
                    const isActive = activeSection === link.href;
                    return (
                      <motion.div
                        key={link.href}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                      >
                        <Link
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between py-2 text-lg font-bold transition-all border-b border-white/5 ${
                            isActive ? "text-[#E68A4D]" : "text-[#cbb8a3] hover:text-[#F5E8D8]"
                          }`}
                        >
                          <span style={{ fontFamily: "var(--font-playfair, serif)" }}>{link.label}</span>
                          <span className="text-[10px] uppercase font-bold tracking-widest text-[#E68A4D]/50">Explore</span>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Info */}
              <div className="border-t border-white/5 pt-8">
                <div className="flex items-center gap-2 text-xs text-[#E68A4D] font-bold uppercase tracking-widest mb-2">
                  <Sparkles size={12} /> Experience Bliss
                </div>
                <p className="text-[#cbb8a3] text-xs leading-relaxed">
                  Khasra 61-63, Gandhi Path Road, Lalarpura, Jaipur
                </p>
                <Link
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="mt-6 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#E68A4D] text-black font-bold text-xs uppercase tracking-widest transition-transform hover:scale-[1.02]"
                >
                  <Calendar size={14} />
                  Book Table
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}