"use client";

/**
 * (website)/layout.jsx
 * Wraps every customer-facing page.
 * On the /menu QR page:
 *   – Navbar is hidden (menu has its own compact top bar)
 *   – Lenis is disabled (SmoothScroll handles this via usePathname)
 */

import { Playfair_Display, Inter } from "next/font/google";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  // Hide navbar on pages that have their own full-screen header
  const hideNavbar = pathname === "/menu" || pathname?.startsWith("/track/") || pathname === "/feedback" || pathname === "/rewards";

  return (
    <SmoothScroll>
      <div className={`${playfair.variable} ${inter.variable} ws`}>
        {/* Hide navbar on QR menu + tracking pages — they have their own top bars */}
        {!hideNavbar && <Navbar />}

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
