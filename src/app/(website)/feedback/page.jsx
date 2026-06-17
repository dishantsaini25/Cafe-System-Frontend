"use client";
/**
 * /feedback — Review Booster Funnel
 *
 * Rating 4–5 → Google Business Review redirect
 * Rating 1–3 → Internal private feedback form
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronRight, Send, Check, Phone, User,
         MessageSquare, ExternalLink, ArrowLeft, Loader2,
         ClipboardCheck } from "lucide-react";
import { toast } from "sonner";
import { reviewsPublicService } from "@/services/reviews.service";

// ── Config ────────────────────────────────────────────────────────────────────
// Replace with your actual Google Maps Place ID
const GOOGLE_PLACE_ID = process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID || "ChIJN1t_tDeuEmsRUsoyG83frY4";
const GOOGLE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`;

const STAR_LABELS = { 1: "Very Poor", 2: "Poor", 3: "Average", 4: "Good", 5: "Excellent" };
const STAR_COLORS = { 1: "#ef4444", 2: "#f97316", 3: "#eab308", 4: "#84cc16", 5: "#22c55e" };

const CATEGORIES = ["Food", "Service", "Vibe", "Ambience", "Value", "General"];

function StarRating({ value, onChange, size = 40 }) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;
  return (
    <div className="flex gap-2 justify-center">
      {[1, 2, 3, 4, 5].map((s) => (
        <motion.button
          key={s}
          type="button"
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}
          className="focus:outline-none"
        >
          <Star
            size={size}
            fill={s <= active ? (STAR_COLORS[active] || "#eab308") : "transparent"}
            stroke={s <= active ? (STAR_COLORS[active] || "#eab308") : "rgba(255,255,255,0.2)"}
            strokeWidth={1.5}
            style={{ transition: "fill 0.15s, stroke 0.15s" }}
          />
        </motion.button>
      ))}
    </div>
  );
}

// ── Positive flow (4–5 stars) ─────────────────────────────────────────────────
function PositiveFlow({ rating, templates, loading, onBack }) {
  const [selected,   setSelected]   = useState(null);
  const [btnState,   setBtnState]   = useState("idle"); // "idle" | "copying" | "opening"
  const [showToast,  setShowToast]  = useState(false);

  const handleSubmit = async () => {
    setBtnState("copying");

    // 1. Copy selected comment to clipboard
    if (selected?.comment) {
      try {
        await navigator.clipboard.writeText(selected.comment);
      } catch {
        // Clipboard blocked (rare on mobile) — still proceed
      }
      // Show the "copied!" toast overlay
      setShowToast(true);
    }

    // 2. Short pause so user sees the feedback, then open Google
    setTimeout(() => {
      setBtnState("opening");
      window.open(GOOGLE_REVIEW_URL, "_blank", "noopener,noreferrer");
      // Reset after redirect
      setTimeout(() => {
        setShowToast(false);
        setBtnState("idle");
      }, 1500);
    }, selected?.comment ? 1200 : 300);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-sm relative">

      {/* ── Clipboard toast overlay ── */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0,   scale: 1    }}
            exit={{    opacity: 0, y: -8,   scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="absolute -top-16 left-0 right-0 z-20 flex justify-center"
          >
            <div
              className="flex items-center gap-2.5 px-4 py-3 rounded-2xl text-sm font-semibold shadow-2xl"
              style={{
                background: "linear-gradient(135deg,rgba(30,20,5,0.97),rgba(45,28,6,0.98))",
                border: "1px solid rgba(201,146,42,0.55)",
                color: "#f5efe6",
                backdropFilter: "blur(16px)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(201,146,42,0.15)",
              }}
            >
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 20, delay: 0.05 }}>
                <ClipboardCheck size={16} style={{ color: "#c9922a" }} />
              </motion.div>
              <span>Review copied! ✨ Just paste it on Google.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center mb-6">
        <div className="text-5xl mb-2">🌟</div>
        <h2 className="text-xl font-bold text-[#f5efe6]"
          style={{ fontFamily: "var(--font-playfair,serif)" }}>
          {STAR_LABELS[rating]}! Thank you
        </h2>
        <p className="text-[#a89070] text-sm mt-1">
          Pick a review below — we'll copy it for you!
        </p>
      </div>

      <p className="text-[#c9922a] text-xs font-bold uppercase tracking-wider mb-3">
        Quick suggestions (optional)
      </p>

      {loading ? (
        <div className="flex justify-center py-6">
          <Loader2 size={24} className="text-[#c9922a] animate-spin" />
        </div>
      ) : (
        <div className="space-y-2 mb-6 max-h-64 overflow-y-auto pr-1">
          {templates.map((tpl) => (
            <motion.button
              key={tpl.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelected(selected?.id === tpl.id ? null : tpl)}
              className="w-full text-left px-4 py-3 rounded-2xl text-sm transition-all"
              style={{
                background: selected?.id === tpl.id
                  ? "rgba(201,146,42,0.18)"
                  : "rgba(255,255,255,0.05)",
                border: selected?.id === tpl.id
                  ? "1px solid rgba(201,146,42,0.5)"
                  : "1px solid rgba(255,255,255,0.08)",
                color: selected?.id === tpl.id ? "#f5efe6" : "#a89070",
              }}
            >
              <div className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full border mt-0.5 flex-shrink-0 flex items-center justify-center"
                  style={{ borderColor: selected?.id === tpl.id ? "#c9922a" : "rgba(255,255,255,0.2)",
                           background:   selected?.id === tpl.id ? "#c9922a" : "transparent" }}>
                  {selected?.id === tpl.id && <Check size={10} className="text-white" />}
                </div>
                <span>"{tpl.comment}"</span>
              </div>
              {tpl.category !== "General" && (
                <span className="mt-1 ml-6 inline-block text-[10px] text-[#7c4a1e] font-semibold uppercase tracking-wide">
                  {tpl.category}
                </span>
              )}
            </motion.button>
          ))}
        </div>
      )}

      {/* Helper hint — only shown when something is selected */}
      <AnimatePresence>
        {selected && btnState === "idle" && (
          <motion.p
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[11px] text-center mb-3 overflow-hidden"
            style={{ color: "#7c4a1e" }}>
            Selected review will be auto-copied to your clipboard 📋
          </motion.p>
        )}
      </AnimatePresence>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleSubmit}
        disabled={btnState !== "idle"}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-white text-base transition-all"
        style={{
          background: btnState === "copying"
            ? "linear-gradient(135deg,#c9922a,#e8b84b)"
            : btnState === "opening"
            ? "linear-gradient(135deg,#3a6b46,#5a9c6a)"
            : "linear-gradient(135deg,#d4622a,#f08050)",
          boxShadow: "0 6px 24px rgba(212,98,42,0.45)",
          transition: "background 0.3s ease",
        }}>
        {btnState === "copying" && (
          <><ClipboardCheck size={18} className="animate-pulse" /> Copying review...</>
        )}
        {btnState === "opening" && (
          <><ExternalLink size={18} /> Opening Google...</>
        )}
        {btnState === "idle" && (
          <>{selected
            ? <><ClipboardCheck size={18} /> Copy & Write on Google</>
            : <><ExternalLink size={18} /> Write on Google</>
          } <ChevronRight size={18} /></>
        )}
      </motion.button>

      <button onClick={onBack}
        className="w-full mt-3 flex items-center justify-center gap-1.5 text-[#7c4a1e] text-sm hover:text-[#a89070] transition-colors">
        <ArrowLeft size={14} /> Change rating
      </button>
    </motion.div>
  );
}

// ── Negative flow (1–3 stars) — internal form ────────────────────────────────
function NegativeFlow({ rating, templates, loading, onBack }) {
  const [selected, setSelected] = useState(null);
  const [name, setName]         = useState("");
  const [phone, setPhone]       = useState("");
  const [comment, setComment]   = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone]         = useState(false);

  const handleTemplateSelect = (tpl) => {
    setSelected(selected?.id === tpl.id ? null : tpl);
    if (selected?.id !== tpl.id) setComment(tpl.comment);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) { toast.error("Please enter your name"); return; }
    if (!comment.trim() || comment.trim().length < 5) { toast.error("Please describe your experience"); return; }
    setSubmitting(true);
    try {
      await reviewsPublicService.submitPrivateFeedback({
        customerName:  name.trim(),
        customerPhone: phone ? `+91${phone}` : null,
        rating,
        comment: comment.trim(),
      });
      setDone(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm text-center">
        <div className="text-6xl mb-4">🙏</div>
        <h2 className="text-xl font-bold text-[#f5efe6] mb-2"
          style={{ fontFamily: "var(--font-playfair,serif)" }}>
          Thank you for your feedback
        </h2>
        <p className="text-[#a89070] text-sm leading-relaxed">
          We take every concern seriously. Our team will look into this and work to improve your experience.
        </p>
        <div className="mt-6 rounded-2xl p-4"
          style={{ background: "rgba(90,156,106,0.1)", border: "1px solid rgba(90,156,106,0.25)" }}>
          <p className="text-xs text-[#5a9c6a]">Your feedback has been recorded privately.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-sm">
      <div className="text-center mb-5">
        <div className="text-4xl mb-2">😔</div>
        <h2 className="text-lg font-bold text-[#f5efe6]"
          style={{ fontFamily: "var(--font-playfair,serif)" }}>
          We're sorry to hear that
        </h2>
        <p className="text-[#a89070] text-sm mt-1">
          Tell us what went wrong — we'll make it right.
        </p>
      </div>

      {!loading && templates.length > 0 && (
        <div className="mb-4">
          <p className="text-[#c9922a] text-xs font-bold uppercase tracking-wider mb-2">What went wrong?</p>
          <div className="flex flex-wrap gap-2">
            {templates.map((tpl) => (
              <button key={tpl.id}
                type="button"
                onClick={() => handleTemplateSelect(tpl)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                style={{
                  background: selected?.id === tpl.id ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.05)",
                  border: selected?.id === tpl.id ? "1px solid rgba(239,68,68,0.5)" : "1px solid rgba(255,255,255,0.1)",
                  color: selected?.id === tpl.id ? "#fca5a5" : "#a89070",
                }}>
                {tpl.comment}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c4a1e]" />
          <input type="text" placeholder="Your name *" value={name}
            onChange={e => setName(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl text-sm text-[#f5efe6] placeholder:text-[#7c4a1e] focus:outline-none"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(201,146,42,0.18)" }} />
        </div>
        <div className="relative">
          <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c4a1e]" />
          <div className="absolute left-9 top-1/2 -translate-y-1/2 text-xs text-[#7c4a1e] font-semibold">+91</div>
          <input type="tel" placeholder="Mobile (optional)" value={phone}
            onChange={e => setPhone(e.target.value.replace(/\D/g,"").slice(0,10))}
            className="w-full pl-20 pr-4 py-3 rounded-2xl text-sm text-[#f5efe6] placeholder:text-[#7c4a1e] focus:outline-none"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(201,146,42,0.18)" }}
            inputMode="numeric" />
        </div>
        <div className="relative">
          <MessageSquare size={15} className="absolute left-3.5 top-3.5 text-[#7c4a1e]" />
          <textarea placeholder="Describe your experience in detail *" value={comment}
            onChange={e => setComment(e.target.value)} rows={4}
            className="w-full pl-10 pr-4 py-3 rounded-2xl text-sm text-[#f5efe6] placeholder:text-[#7c4a1e] focus:outline-none resize-none"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(201,146,42,0.18)" }} />
        </div>
        <motion.button type="submit" whileTap={{ scale: 0.97 }} disabled={submitting}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-white text-base"
          style={{ background: "linear-gradient(135deg,#7c4a1e,#a0623c)",
                   boxShadow: "0 4px 20px rgba(124,74,30,0.4)" }}>
          {submitting
            ? <><Loader2 size={18} className="animate-spin" /> Submitting...</>
            : <><Send size={18} /> Submit Feedback</>}
        </motion.button>
      </form>

      <button onClick={onBack}
        className="w-full mt-3 flex items-center justify-center gap-1.5 text-[#7c4a1e] text-sm hover:text-[#a89070] transition-colors">
        <ArrowLeft size={14} /> Change rating
      </button>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function FeedbackPage() {
  const [rating,    setRating]    = useState(0);
  const [templates, setTemplates] = useState([]);
  const [tplLoading, setTplLoading] = useState(false);
  const [phase, setPhase]         = useState("rate"); // "rate" | "positive" | "negative"

  // Fetch templates when rating selected
  useEffect(() => {
    if (!rating) return;
    setTplLoading(true);
    reviewsPublicService.getTemplates(rating)
      .then(data => setTemplates(data || []))
      .catch(() => setTemplates([]))
      .finally(() => setTplLoading(false));
  }, [rating]);

  const handleRatingSelect = (r) => {
    setRating(r);
    setTemplates([]);
  };

  const handleProceed = () => {
    if (!rating) { toast.error("Please select a rating first"); return; }
    setPhase(rating >= 4 ? "positive" : "negative");
  };

  const handleBack = () => { setPhase("rate"); };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12"
      style={{ background: "#0a0603" }}>
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[300px] rounded-full blur-[120px] opacity-10"
          style={{ background: "radial-gradient(ellipse,#d4622a,transparent)" }} />
      </div>

      <div className="relative z-10 w-full max-w-sm">
        <AnimatePresence mode="wait">
          {phase === "rate" && (
            <motion.div key="rate"
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}
              className="w-full">
              {/* Header */}
              <div className="text-center mb-10">
                <motion.div animate={{ rotate: [0, -8, 8, 0] }}
                  transition={{ repeat: Infinity, duration: 4, delay: 1 }}
                  className="text-6xl mb-4 inline-block">🐱</motion.div>
                <h1 className="text-2xl font-bold text-[#f5efe6]"
                  style={{ fontFamily: "var(--font-playfair,serif)" }}>
                  How was your visit?
                </h1>
                <p className="text-[#a89070] text-sm mt-2">
                  Your feedback helps us serve you better
                </p>
              </div>

              {/* Stars */}
              <div className="rounded-3xl p-8 mb-6"
                style={{ background: "linear-gradient(145deg,rgba(45,20,6,0.8),rgba(20,10,3,0.9))",
                         border: "1px solid rgba(201,146,42,0.2)" }}>
                <StarRating value={rating} onChange={handleRatingSelect} size={44} />
                <AnimatePresence>
                  {rating > 0 && (
                    <motion.p key={rating}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-center mt-4 font-bold text-base"
                      style={{ color: STAR_COLORS[rating] }}>
                      {STAR_LABELS[rating]}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleProceed}
                disabled={!rating}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-white text-base disabled:opacity-40 transition-opacity"
                style={{ background: rating
                  ? "linear-gradient(135deg,#d4622a,#f08050)"
                  : "rgba(255,255,255,0.08)",
                  boxShadow: rating ? "0 6px 24px rgba(212,98,42,0.45)" : "none" }}>
                Continue <ChevronRight size={18} />
              </motion.button>

              <p className="text-center text-[#7c4a1e] text-[11px] mt-4">
                Tap a star to rate your experience
              </p>
            </motion.div>
          )}

          {phase === "positive" && (
            <motion.div key="positive"
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}>
              <PositiveFlow rating={rating} templates={templates}
                loading={tplLoading} onBack={handleBack} />
            </motion.div>
          )}

          {phase === "negative" && (
            <motion.div key="negative"
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}>
              <NegativeFlow rating={rating} templates={templates}
                loading={tplLoading} onBack={handleBack} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
