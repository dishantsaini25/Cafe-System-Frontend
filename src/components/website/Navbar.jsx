"use client";

/**
 * Navbar.jsx
 * Clean minimal navbar.
 * GSAP animates the background in/out on scroll.
 * The nav starts transparent over the hero and
 * smoothly gains a blurred dark background as soon
 * as the user scrolls past ~60px.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShoppingCart, Menu, X } from "lucide-react";
import useCartStore from "@/store/cartStore";

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { href: "/",        label: "Home"    },
  { href: "/about",   label: "About"   },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const navRef     = useRef(null);
  const pathname   = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { items, tableNumber, toggleCart } = useCartStore();
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const isMenuPage = pathname?.startsWith("/table");

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    /* ── GSAP: fade in the solid background on scroll ── */
    const ctx = gsap.context(() => {
      gsap.to(nav, {
        "--nav-bg-opacity": 1,           // custom CSS var driven by GSAP
        "--nav-border-opacity": 1,
        ease: "none",
        scrollTrigger: {
          trigger: "body",
          start: "top-=60 top",          // 60px scroll → fully opaque
          end: "top-=120 top",
          scrub: 0.5,
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* ── Main navbar ── */}
      <nav
        ref={navRef}
        style={{
          "--nav-bg-opacity": "0",
          "--nav-border-opacity": "0",
        }}
        className="fixed top-0 left-0 right-0 z-50 transition-none"
      >
        {/* Pseudo-background layer driven by the CSS var */}
        <div
          className="absolute inset-0"
          style={{
            background: "rgba(10,6,3,0.92)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            opacity: "var(--nav-bg-opacity)",
            borderBottom: "1px solid rgba(201,146,42,var(--nav-border-opacity, 0))",
            transition: "opacity 0.3s",
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between h-16 md:h-20">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <motion.div
                whileHover={{ rotate: 18, scale: 1.08 }}
                transition={{ type: "spring", stiffness: 320 }}
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, #3d2009, #1a0f05)",
                  border: "1px solid rgba(201,146,42,0.3)",
                }}
              >
                <span className="text-lg leading-none">🐱</span>
              </motion.div>
              <div>
                <span className="font-bold text-[#f5efe6] text-xl leading-none block"
                  style={{ fontFamily: "var(--font-playfair, serif)", letterSpacing: "-0.02em" }}>
                  Beanstalk
                </span>
                <span className="text-[9px] tracking-[0.3em] uppercase leading-none"
                  style={{ color: "#7c5030" }}>
                  Cat Café · Jaipur
                </span>
              </div>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                      active ? "text-[#f5efe6]" : "text-[#a89070] hover:text-[#f5efe6]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full"
                        style={{
                          background: "rgba(201,146,42,0.12)",
                          border: "1px solid rgba(201,146,42,0.22)",
                        }}
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {/* Table badge */}
              {tableNumber && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="hidden sm:flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold"
                  style={{
                    background: "rgba(58,107,70,0.15)",
                    border: "1px solid rgba(58,107,70,0.3)",
                    color: "#6aab7e",
                  }}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-[#5a9c6a] animate-pulse" />
                  Table {tableNumber}
                </motion.div>
              )}

              {/* Cart button (only on menu pages) */}
              {isMenuPage && (
                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={toggleCart}
                  className="relative w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{
                    background: "linear-gradient(135deg, #d4622a, #f08050)",
                    boxShadow: "0 4px 20px rgba(212,98,42,0.4)",
                  }}
                >
                  <ShoppingCart size={17} />
                  {totalItems > 0 && (
                    <motion.span
                      key={totalItems}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 22 }}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[#0e0805] text-[10px] font-black"
                      style={{ background: "#f5efe6" }}
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </motion.button>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#f5efe6] transition-colors"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(201,146,42,0.2)",
                }}
              >
                {mobileOpen ? <X size={17} /> : <Menu size={17} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Mobile menu ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed top-16 left-0 right-0 z-40 md:hidden"
            style={{
              background: "rgba(10,6,3,0.97)",
              backdropFilter: "blur(24px)",
              borderBottom: "1px solid rgba(201,146,42,0.15)",
            }}
          >
            <div className="px-6 py-6 flex flex-col gap-1">
              {tableNumber && (
                <div className="flex items-center gap-2 rounded-xl px-4 py-2.5 mb-3 text-sm font-bold"
                  style={{
                    background: "rgba(58,107,70,0.12)",
                    border: "1px solid rgba(58,107,70,0.2)",
                    color: "#5a9c6a",
                  }}>
                  <div className="w-2 h-2 rounded-full bg-[#5a9c6a] animate-pulse" />
                  You're at Table {tableNumber}
                </div>
              )}
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-4 py-3.5 rounded-xl text-base font-semibold no-underline transition-all ${
                      pathname === link.href
                        ? "text-[#f5efe6]"
                        : "text-[#a89070] hover:text-[#f5efe6]"
                    }`}
                    style={
                      pathname === link.href
                        ? { background: "rgba(201,146,42,0.12)", border: "1px solid rgba(201,146,42,0.2)" }
                        : {}
                    }
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
