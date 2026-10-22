"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { Coffee, MapPin, Clock, Heart } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function FooterSection() {
  const footerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      
      gsap.fromTo(footerRef.current?.querySelectorAll(".footer-item"),
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );

    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer ref={footerRef} className="bg-[#050302] pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand */}
          <div className="footer-item">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">☕</span>
              <div>
                <h3 className="text-xl font-bold text-[#f5efe6]"
                  style={{ fontFamily: "var(--font-playfair, serif)" }}>
                  Beanstalk
                </h3>
                <p className="text-[#7c5030] text-[10px] tracking-[0.2em] uppercase">
                  Cat Café · Jaipur
                </p>
              </div>
            </div>
            <p className="text-[#a89070] text-sm leading-relaxed">
              Where every coffee comes with a story and every visit feels like coming home.
            </p>
          </div>

          {/* Hours */}
          <div className="footer-item">
            <h4 className="text-[#f5efe6] font-semibold mb-4 flex items-center gap-2">
              <Clock size={16} className="text-[#c9922a]" /> Hours
            </h4>
            <div className="space-y-2 text-[#a89070] text-sm">
              <p>Monday - Friday: 9 AM - 10 PM</p>
              <p>Saturday - Sunday: 10 AM - 11 PM</p>
            </div>
          </div>

          {/* Contact */}
          <div className="footer-item">
            <h4 className="text-[#f5efe6] font-semibold mb-4 flex items-center gap-2">
              <MapPin size={16} className="text-[#c9922a]" /> Location
            </h4>
            <div className="space-y-2 text-[#a89070] text-sm">
              <p>C-12, MI Road, Jaipur</p>
              <p>Rajasthan, India - 302001</p>
              <p>📞 +91 80588 24521</p>
            </div>
          </div>

          {/* Social - Pure emoji/text, no icon imports */}
          <div className="footer-item">
            <h4 className="text-[#f5efe6] font-semibold mb-4">Follow Us</h4>
            <div className="flex gap-4">
              <Link
                href="#"
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#d4622a] flex items-center justify-center transition-all duration-300 hover:scale-110 text-[#a89070] hover:text-white text-xl"
              >
                📷
              </Link>
              <Link
                href="#"
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#d4622a] flex items-center justify-center transition-all duration-300 hover:scale-110 text-[#a89070] hover:text-white text-xl"
              >
                🐦
              </Link>
              <Link
                href="#"
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#d4622a] flex items-center justify-center transition-all duration-300 hover:scale-110 text-[#a89070] hover:text-white font-bold text-sm"
              >
                f
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-item pt-8 border-t border-[#c9922a]/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[#7c5030] text-xs">
            © 2024 Beanstalk Cat Café. All rights reserved.
          </p>
          <div className="flex gap-6 text-[#7c5030] text-xs">
            <Link href="/privacy" className="hover:text-[#c9922a] transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-[#c9922a] transition-colors">Terms</Link>
            <Link href="/contact" className="hover:text-[#c9922a] transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}