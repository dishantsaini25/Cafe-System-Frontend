"use client";
/**
 * UpsellPopup — shown when a menu item is added to cart
 * Props:
 *   suggestion: { suggestedItem: { id, name, price, imageUrl }, message }
 *   onAdd:    () => void  — add suggested item to cart
 *   onDismiss:() => void  — close popup
 */
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Sparkles } from "lucide-react";

const FALLBACK = "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=200&q=60";

export default function UpsellPopup({ suggestion, onAdd, onDismiss }) {
  if (!suggestion) return null;
  const { suggestedItem, message } = suggestion;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 80, scale: 0.94 }}
        animate={{ opacity: 1, y: 0,  scale: 1    }}
        exit={{    opacity: 0, y: 60, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
        className="fixed bottom-28 left-3 right-3 z-50 sm:left-auto sm:right-5 sm:w-96"
      >
        <div
          className="rounded-2xl overflow-hidden shadow-2xl"
          style={{
            background:   "linear-gradient(145deg,rgba(20,10,3,0.98),rgba(35,18,5,0.99))",
            border:       "1px solid rgba(201,146,42,0.35)",
            backdropFilter: "blur(20px)",
            boxShadow:    "0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(201,146,42,0.1)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 pt-3.5 pb-2"
            style={{ borderBottom: "1px solid rgba(201,146,42,0.1)" }}>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg,#d4622a,#f08050)" }}>
                <Sparkles size={12} className="text-white" />
              </div>
              <span className="text-[11px] font-bold tracking-widest uppercase"
                style={{ color: "#c9922a" }}>
                Pairs Well With
              </span>
            </div>
            <button onClick={onDismiss}
              className="w-6 h-6 rounded-full flex items-center justify-center transition-colors"
              style={{ color: "#7c4a1e", background: "rgba(255,255,255,0.04)" }}>
              <X size={13} />
            </button>
          </div>

          {/* Body */}
          <div className="flex items-center gap-3 px-4 py-3">
            {/* Item image */}
            <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border"
              style={{ borderColor: "rgba(201,146,42,0.15)" }}>
              <img
                src={suggestedItem.imageUrl || FALLBACK}
                alt={suggestedItem.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.src = FALLBACK; }}
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-[11px] text-[#a89070] leading-snug mb-0.5 line-clamp-2">
                {message || `This goes perfectly with what you just added!`}
              </p>
              <p className="font-bold text-[#f5efe6] text-sm leading-tight"
                style={{ fontFamily: "var(--font-playfair,serif)" }}>
                {suggestedItem.name}
              </p>
              <p className="font-black text-base mt-0.5"
                style={{ color: "#c9922a", fontFamily: "var(--font-playfair,serif)" }}>
                Rs.{Number(suggestedItem.price).toFixed(0)}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 px-4 pb-4">
            <button onClick={onDismiss}
              className="flex-1 py-2.5 rounded-xl text-xs font-semibold transition-colors"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#7c4a1e" }}>
              No thanks
            </button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={onAdd}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5"
              style={{
                background:  "linear-gradient(135deg,#d4622a,#f08050)",
                boxShadow:   "0 4px 16px rgba(212,98,42,0.4)",
              }}>
              <Plus size={14} /> Yes, Add It!
            </motion.button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
