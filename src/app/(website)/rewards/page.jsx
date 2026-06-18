"use client";
/**
 * /rewards — Customer loyalty card page
 * Customer enters their phone to check stamp count + rewards
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Star, Gift, ChevronRight, Loader2, Award, TrendingUp } from "lucide-react";
import { loyaltyPublicService } from "@/services/loyalty.service";

const STAMP_THRESHOLD = 1000; // mirrors backend

function StampGrid({ count }) {
  return (
    <div className="grid grid-cols-5 gap-2.5">
      {Array.from({ length: 10 }).map((_, i) => {
        const filled   = i < count;
        const isMilestone5  = i === 4;
        const isMilestone10 = i === 9;
        return (
          <motion.div
            key={i}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1,   opacity: 1 }}
            transition={{ delay: i * 0.04, type: "spring", stiffness: 400, damping: 20 }}
            className="aspect-square rounded-xl flex items-center justify-center relative"
            style={{
              background: filled
                ? (isMilestone10
                    ? "linear-gradient(135deg,#c9922a,#e8c46a)"
                    : isMilestone5
                    ? "linear-gradient(135deg,#d4622a,#f08050)"
                    : "linear-gradient(135deg,#3a6b46,#5a9c6a)")
                : "rgba(255,255,255,0.04)",
              border: filled
                ? "none"
                : `1px solid rgba(201,146,42,${isMilestone5||isMilestone10 ? "0.4" : "0.12"})`,
              boxShadow: filled ? "0 3px 12px rgba(0,0,0,0.3)" : "none",
            }}
          >
            {filled ? (
              <Star size={16} fill="white" stroke="none" />
            ) : (
              <Star size={14}
                stroke={isMilestone5||isMilestone10 ? "rgba(201,146,42,0.5)" : "rgba(255,255,255,0.12)"}
                strokeWidth={1.5}
                fill="none" />
            )}
            {(isMilestone5 || isMilestone10) && (
              <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black"
                style={{ background: filled ? "#fff" : "rgba(201,146,42,0.2)",
                         color:  filled ? "#d4622a" : "rgba(201,146,42,0.5)" }}>
                {isMilestone10 ? "10" : "5"}
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

function RewardCard({ reward, unlocked }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-3 p-3 rounded-2xl"
      style={{
        background: unlocked
          ? "linear-gradient(135deg,rgba(58,107,70,0.15),rgba(90,156,106,0.08))"
          : "rgba(255,255,255,0.03)",
        border: unlocked
          ? "1px solid rgba(90,156,106,0.3)"
          : "1px solid rgba(255,255,255,0.06)",
      }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: unlocked ? "rgba(90,156,106,0.2)" : "rgba(255,255,255,0.05)" }}>
        <Gift size={18} style={{ color: unlocked ? "#5a9c6a" : "#7c4a1e" }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-bold text-sm ${unlocked ? "text-[#5a9c6a]" : "text-[#a89070]"}`}>
          {reward.stamps} Stamps
        </p>
        <p className={`text-xs mt-0.5 ${unlocked ? "text-[#a89070]" : "text-[#7c4a1e]"}`}>
          {reward.label}
        </p>
      </div>
      {unlocked && (
        <div className="px-2.5 py-1 rounded-full text-[10px] font-bold"
          style={{ background: "rgba(90,156,106,0.2)", color: "#5a9c6a", border: "1px solid rgba(90,156,106,0.3)" }}>
          Unlocked ✓
        </div>
      )}
    </motion.div>
  );
}

export default function RewardsPage() {
  const [phone,   setPhone]   = useState("");
  const [loading, setLoading] = useState(false);
  const [card,    setCard]    = useState(null);
  const [error,   setError]   = useState("");

  const handleLookup = async (e) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, "").slice(-10);
    if (cleaned.length < 10) { setError("Enter a valid 10-digit mobile number"); return; }
    setError("");
    setLoading(true);
    try {
      const data = await loyaltyPublicService.getCard(`+91${cleaned}`);
      setCard(data);
      if (!data) setError("No loyalty card found for this number. Start ordering to earn stamps!");
    } catch {
      setError("Could not fetch your card. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const REWARDS_LIST = [
    { stamps: 5,  label: "10% Off your next bill!",  type: "DISCOUNT_10_PCT" },
    { stamps: 10, label: "1 Free Dessert!",           type: "FREE_DESSERT" },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12"
      style={{ background: "#0a0603" }}>
      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-64 rounded-full blur-[120px] opacity-10"
          style={{ background: "radial-gradient(ellipse,#c9922a,transparent)" }} />
      </div>

      <div className="relative z-10 w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🐾</div>
          <h1 className="text-2xl font-bold text-[#f5efe6]"
            style={{ fontFamily: "var(--font-playfair,serif)" }}>
            My Rewards
          </h1>
          <p className="text-[#a89070] text-sm mt-1.5">
            Earn stamps. Unlock rewards. Keep coming back!
          </p>
        </div>

        {/* Lookup form */}
        {!card && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl p-6 mb-6"
            style={{ background: "linear-gradient(145deg,rgba(45,20,6,0.8),rgba(20,10,3,0.9))",
                     border: "1px solid rgba(201,146,42,0.2)" }}>
            <form onSubmit={handleLookup} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold tracking-widest uppercase text-[#c9922a] mb-1.5 block">
                  Your Mobile Number
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                    <span className="text-xs">🇮🇳</span>
                    <span className="text-xs text-[#7c4a1e] font-semibold">+91</span>
                  </div>
                  <input type="tel" inputMode="numeric" placeholder="Enter your number"
                    value={phone}
                    onChange={e => { setPhone(e.target.value.replace(/\D/g,"").slice(0,10)); setError(""); }}
                    className="w-full pl-16 pr-4 py-3.5 rounded-2xl text-sm font-medium text-[#f5efe6] placeholder:text-[#7c4a1e] focus:outline-none"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(201,146,42,0.18)" }} />
                </div>
                {error && <p className="text-red-400 text-xs mt-1.5 ml-1">{error}</p>}
              </div>
              <motion.button type="submit" whileTap={{ scale: 0.97 }} disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-white text-sm"
                style={{ background: "linear-gradient(135deg,#d4622a,#f08050)",
                         boxShadow: "0 6px 24px rgba(212,98,42,0.4)" }}>
                {loading
                  ? <><Loader2 size={16} className="animate-spin" /> Checking...</>
                  : <>Check My Rewards <ChevronRight size={16} /></>}
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* Card display */}
        <AnimatePresence>
          {card && (
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }} className="space-y-4">

              {/* Stats bar */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl p-4 text-center"
                  style={{ background: "rgba(201,146,42,0.08)", border: "1px solid rgba(201,146,42,0.18)" }}>
                  <p className="text-3xl font-black" style={{ color: "#c9922a",
                    fontFamily: "var(--font-playfair,serif)" }}>{card.stampsCount}</p>
                  <p className="text-[10px] text-[#a89070] mt-0.5 font-semibold uppercase tracking-wider">Stamps Earned</p>
                </div>
                <div className="rounded-2xl p-4 text-center"
                  style={{ background: "rgba(90,156,106,0.08)", border: "1px solid rgba(90,156,106,0.18)" }}>
                  <p className="text-3xl font-black" style={{ color: "#5a9c6a",
                    fontFamily: "var(--font-playfair,serif)" }}>
                    Rs.{Math.round(card.totalSpent)}
                  </p>
                  <p className="text-[10px] text-[#a89070] mt-0.5 font-semibold uppercase tracking-wider">Total Spent</p>
                </div>
              </div>

              {/* Stamp grid */}
              <div className="rounded-3xl p-5"
                style={{ background: "linear-gradient(145deg,rgba(45,20,6,0.8),rgba(20,10,3,0.9))",
                         border: "1px solid rgba(201,146,42,0.2)" }}>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: "#c9922a" }}>
                    Your Stamps
                  </p>
                  <p className="text-[10px] text-[#7c4a1e]">Orders &gt; Rs.{STAMP_THRESHOLD} earn a stamp</p>
                </div>
                <StampGrid count={card.stampsCount} />

                {/* Next reward hint */}
                {card.nextReward?.reward && (
                  <div className="mt-4 pt-3 border-t flex items-center gap-2"
                    style={{ borderColor: "rgba(201,146,42,0.1)" }}>
                    <TrendingUp size={14} style={{ color: "#c9922a" }} />
                    <p className="text-xs" style={{ color: "#a89070" }}>
                      <span className="font-bold text-[#c9922a]">{card.nextReward.stampsNeeded} more stamp{card.nextReward.stampsNeeded !== 1 ? "s" : ""}</span>
                      {" "}to unlock{" "}
                      <span className="font-bold text-[#f5efe6]">{card.nextReward.reward.label}</span>
                    </p>
                  </div>
                )}
                {!card.nextReward?.reward && (
                  <p className="mt-4 text-center text-xs text-[#5a9c6a] font-semibold">
                    🎉 You've unlocked all rewards!
                  </p>
                )}
              </div>

              {/* Rewards list */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold tracking-widest uppercase px-1" style={{ color: "#c9922a" }}>
                  Available Rewards
                </p>
                {REWARDS_LIST.map(r => (
                  <RewardCard key={r.stamps} reward={r} unlocked={card.stampsCount >= r.stamps} />
                ))}
              </div>

              {/* Customer info */}
              <div className="rounded-2xl p-3 flex items-center gap-2"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <Award size={14} style={{ color: "#7c4a1e" }} />
                <div>
                  {card.customerName && (
                    <p className="text-xs font-semibold text-[#f5efe6]">{card.customerName}</p>
                  )}
                  <p className="text-[10px] text-[#7c4a1e]">Member since {new Date(card.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</p>
                </div>
              </div>

              <button onClick={() => { setCard(null); setPhone(""); }}
                className="w-full text-center text-xs text-[#7c4a1e] hover:text-[#a89070] transition-colors py-2">
                Check a different number
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* How it works */}
        {!card && (
          <div className="mt-2 space-y-2">
            <p className="text-[11px] font-bold tracking-widest uppercase text-center" style={{ color: "#7c4a1e" }}>
              How it works
            </p>
            {[
              { icon: "🛍", text: `Order above Rs.${STAMP_THRESHOLD} → earn 1 stamp` },
              { icon: "⭐", text: "5 stamps → 10% off your bill" },
              { icon: "🎂", text: "10 stamps → 1 free dessert" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(201,146,42,0.08)" }}>
                <span className="text-base">{item.icon}</span>
                <p className="text-xs text-[#a89070]">{item.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
