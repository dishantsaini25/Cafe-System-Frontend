"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MapPin, Clock, Phone, Send } from "lucide-react"; // Brand icons removed from here

gsap.registerPlugin(ScrollTrigger);

// --- CUSTOM BRAND ICONS (To avoid build errors) ---

const InstagramIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37C16 10.5 15.35 10 14.5 10H9.5C8.65 10 8 10.5 8 11.37C8 12.24 8.65 13 9.5 13H14.5C15.35 13 16 12.24 16 11.37Z"></path>
    <line x1="12" y1="2" x2="12" y2="4"></line>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const FacebookIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v-3H5v18h3v-8h2v8h3v-8h3v8h3V1 la-z"></path>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v-3H5v18h3v-8h2v8h3v-8h3v8h3V1 la-z" style={{ display: 'none' }}></path>
    {/* Simplified FB Path for better compatibility */}
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v-3H5v18h3v-8h2v8h3v-8h3v8h3V1" stroke="none" fill="currentColor" opacity="0" />
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v-3H5v18h3v-8h2v8h3v-8h3v8h3V2" />
  </svg>
);

const TwitterIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 6h16M4 12h16M4 18h7" /> {/* Simplified X-style layout */}
    <path d="M8.59 16.58L13.7 11.25l-4.61-4.33" />
    <path d="M11 16.58l5.1-5.33" />
  </svg>
);

export default function ContactFooter() {
  const sectionRef = useRef(null);

  useGSAP(() => {
    gsap.from(".footer-reveal", {
      opacity: 0,
      y: 30,
      stagger: 0.2,
      duration: 1,
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 80%",
      },
    });
  }, { scope: sectionRef });

  return (
    <footer id="contact" ref={sectionRef} className="relative bg-[#0B0908] pt-28 pb-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        
        <div className="grid lg:grid-cols-2 gap-20 mb-32">
          <div className="space-y-12">
            <div className="footer-reveal">
              <h2 className="text-5xl font-bold text-[#F5E8D8] mb-6" style={{ fontFamily: "var(--font-playfair, serif)" }}>
                Visit The <span className="text-[#E68A4D]">Sanctuary</span>
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed max-w-md">
                Ready to experience the magic? Come visit us and let our furry friends make your day special.
              </p>
            </div>

            <div className="space-y-6">
              <div className="footer-reveal flex items-start gap-5">
                <div className="p-3 rounded-2xl bg-[#E68A4D]/10 text-[#E68A4D]"><MapPin size={24} /></div>
                <div>
                  <h4 className="text-white font-bold">Location</h4>
                  <p className="text-gray-400">Khasra 61-63, Gandhi Path Road, Lalarpura, Jaipur</p>
                </div>
              </div>
              <div className="footer-reveal flex items-start gap-5">
                <div className="p-3 rounded-2xl bg-[#E68A4D]/10 text-[#E68A4D]"><Clock size={24} /></div>
                <div>
                  <h4 className="text-white font-bold">Opening Hours</h4>
                  <p className="text-gray-400">Daily: 10:30 AM — 10:30 PM</p>
                </div>
              </div>
              <div className="footer-reveal flex items-start gap-5">
                <div className="p-3 rounded-2xl bg-[#E68A4D]/10 text-[#E68A4D]"><Phone size={24} /></div>
                <div>
                  <h4 className="text-white font-bold">Contact</h4>
                  <p className="text-gray-400">+91 8058824521</p>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-reveal relative">
            <div className="absolute -inset-4 bg-gradient-to-br from-[#E68A4D]/20 to-transparent blur-3xl opacity-50" />
            <div className="relative p-8 lg:p-12 rounded-[40px] bg-white/[0.03] border border-white/10 backdrop-blur-xl">
              <h3 className="text-3xl font-bold text-[#F5E8D8] mb-8">Book a Date with Cats</h3>
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase ml-2">Name</label>
                    <input type="text" className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:border-[#E68A4D] outline-none transition" placeholder="Your Name" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase ml-2">Email</label>
                    <input type="email" className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:border-[#E68A4D] outline-none transition" placeholder="Email address" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-2">Message</label>
                  <textarea rows={4} className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:border-[#E68A4D] outline-none transition resize-none" placeholder="Any special requests?"></textarea>
                </div>
                <button className="w-full py-5 rounded-2xl bg-[#E68A4D] text-black font-bold hover:scale-[1.02] transition-all shadow-lg shadow-[#E68A4D]/20 flex items-center justify-center gap-2">
                  Send Request <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="pt-20 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#E68A4D] rounded-full flex items-center justify-center text-black font-bold">B</div>
            <span className="text-2xl font-bold text-[#F5E8D8]" style={{ fontFamily: "var(--font-playfair, serif)" }}>Beanstalk</span>
          </div>
          
          <div className="flex gap-6">
            <a href="https://instagram.com/beanstalk.__" target="_blank" className="text-gray-500 hover:text-[#E68A4D] transition">
              <InstagramIcon size={20} />
            </a>
            <a href="#" className="text-gray-500 hover:text-[#E68A4D] transition">
              <FacebookIcon size={20} />
            </a>
            <a href="#" className="text-gray-500 hover:text-[#E68A4D] transition">
              <TwitterIcon size={20} />
            </a>
          </div>
          
          <p className="text-gray-500 text-sm">© 2026 Beanstalk Café. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}