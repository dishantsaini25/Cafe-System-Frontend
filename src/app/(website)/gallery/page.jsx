"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { X, ZoomIn, Heart } from "lucide-react";

const GALLERY = [
  { id: 1, src: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80", thumb: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&q=80", label: "The Main Lounge", tag: "space" },
  { id: 2, src: "https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=800&q=80", thumb: "https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=400&q=80", label: "Luna's Favourite Spot", tag: "cats" },
  { id: 3, src: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80", thumb: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80", label: "Morning Espresso", tag: "drinks" },
  { id: 4, src: "https://images.unsplash.com/photo-1586671267731-da2cf3ceeb80?w=800&q=80", thumb: "https://images.unsplash.com/photo-1586671267731-da2cf3ceeb80?w=400&q=80", label: "Mochi in the Corner", tag: "cats" },
  { id: 5, src: "https://images.unsplash.com/photo-1534040385115-33dcb3acba5b?w=800&q=80", thumb: "https://images.unsplash.com/photo-1534040385115-33dcb3acba5b?w=400&q=80", label: "Latte Art", tag: "drinks" },
  { id: 6, src: "https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=800&q=80", thumb: "https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=400&q=80", label: "Avocado Toast", tag: "food" },
  { id: 7, src: "https://images.unsplash.com/photo-1577368211130-4bbd0181ddf0?w=800&q=80", thumb: "https://images.unsplash.com/photo-1577368211130-4bbd0181ddf0?w=400&q=80", label: "Dalgona Delight", tag: "drinks" },
  { id: 8, src: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80", thumb: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80", label: "Earl Grey Vibes", tag: "drinks" },
  { id: 9, src: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=800&q=80", thumb: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=400&q=80", label: "Cat Paw Waffles", tag: "food" },
  { id: 10, src: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=800&q=80", thumb: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80", label: "Cat Ear Cookies", tag: "food" },
  { id: 11, src: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=80", thumb: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&q=80", label: "Matcha Tiramisu", tag: "food" },
  { id: 12, src: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=800&q=80", thumb: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&q=80", label: "Ceremonial Matcha", tag: "drinks" },
];

const TAGS = ["all", "cats", "drinks", "food", "space"];

export default function GalleryPage() {
  const [activeTag, setActiveTag] = useState("all");
  const [lightbox, setLightbox] = useState(null);

  const filtered = activeTag === "all" ? GALLERY : GALLERY.filter((g) => g.tag === activeTag);

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-32 pb-16 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full blur-[140px] opacity-12"
            style={{ background: "radial-gradient(ellipse, #d4622a, transparent)" }} />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="text-xs font-bold text-[#c9922a] tracking-[0.25em] uppercase mb-5 block">Gallery</span>
            <h1 className="ws-heading text-6xl sm:text-7xl text-[#f5efe6] mb-4">
              Life at <span className="ws-gradient-text">Beanstalk</span>
            </h1>
            <p className="text-[#a89070] text-lg">Moments, vibes, and fur — captured.</p>
          </motion.div>
        </div>
      </section>

      {/* Tag filter */}
      <div className="sticky top-16 z-30 border-b border-[#c9922a]/10"
        style={{ background: "rgba(14,8,5,0.95)", backdropFilter: "blur(24px)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex gap-3 overflow-x-auto no-scrollbar">
          {TAGS.map((tag) => (
            <motion.button
              key={tag}
              onClick={() => setActiveTag(tag)}
              whileTap={{ scale: 0.93 }}
              className={`px-5 py-2 rounded-full text-sm font-semibold capitalize whitespace-nowrap border transition-all ${
                activeTag === tag
                  ? "text-[#f5efe6] border-[#c9922a]/50"
                  : "text-[#a89070] border-[#c9922a]/15 hover:border-[#c9922a]/35 hover:text-[#f5efe6]"
              }`}
              style={activeTag === tag ? { background: "rgba(201,146,42,0.15)" } : {}}
            >
              {tag === "all" ? "✨ All" : tag === "cats" ? "🐱 Cats" : tag === "drinks" ? "☕ Drinks" : tag === "food" ? "🍽 Food" : "🏡 Space"}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Masonry grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTag}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4"
          >
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="break-inside-avoid"
              >
                <div
                  className="relative group cursor-pointer rounded-2xl overflow-hidden"
                  style={{ border: "1px solid rgba(201,146,42,0.1)" }}
                  onClick={() => setLightbox(item)}
                >
                  <img src={item.thumb} alt={item.label}
                    className="w-full object-cover transition-transform duration-700 group-hover:scale-108" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <div>
                      <p className="text-[#f5efe6] font-semibold text-sm">{item.label}</p>
                      <p className="text-[#a89070] text-xs capitalize">{item.tag}</p>
                    </div>
                  </div>
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: "rgba(255,255,255,0.12)", backdropFilter: "blur(8px)" }}>
                    <ZoomIn size={14} className="text-white" />
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.92)", backdropFilter: "blur(20px)" }}
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img src={lightbox.src} alt={lightbox.label}
                className="w-full max-h-[80vh] object-contain rounded-2xl" />
              <div className="absolute bottom-0 left-0 right-0 p-6 rounded-b-2xl"
                style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent)" }}>
                <p className="text-[#f5efe6] font-semibold text-lg">{lightbox.label}</p>
                <p className="text-[#a89070] text-sm capitalize">{lightbox.tag}</p>
              </div>
              <button
                onClick={() => setLightbox(null)}
                className="absolute -top-4 -right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-xl"
                style={{ background: "#f5efe6", color: "#0e0805" }}
              >
                <X size={16} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="border-t border-[#c9922a]/10 py-10 text-center text-[#3d2009] text-sm">
        Beanstalk Cat Café · Jaipur © 2024
      </footer>
    </div>
  );
}
