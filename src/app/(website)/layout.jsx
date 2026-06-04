"use client";

/**
 * (website)/layout.jsx
 * Wraps every customer-facing page with:
 *  - Playfair Display + Inter fonts
 *  - Lenis smooth scroll (SmoothScroll component)
 *  - Navbar
 *  - Page transition (Framer Motion)
 *  - Sonner toast provider
 */

import { Playfair_Display, Inter } from "next/font/google";
import { Toaster } from "sonner";
import Navbar from "@/components/website/Navbar";
import PageTransition from "@/components/website/PageTransition";
import SmoothScroll from "@/components/website/SmoothScroll";
import "./website.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export default function WebsiteLayout({ children }) {
  return (
    <SmoothScroll>
      <div className={`${playfair.variable} ${inter.variable} ws`}>
        <Navbar />
        <PageTransition>
          <main>{children}</main>
        </PageTransition>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#1a0f05",
              color: "#f5efe6",
              border: "1px solid rgba(201,146,42,0.4)",
              borderRadius: "14px",
              fontFamily: "var(--font-inter)",
              fontSize: "14px",
            },
          }}
        />
      </div>
    </SmoothScroll>
  );
}
