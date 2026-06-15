"use client";
/**
 * GuestInfoForm
 * Collects: name, phone, email, member count
 * Email is optional but recommended — order confirmation + tracking link sent via email
 * Phone is optional — WhatsApp tracking (Indian numbers)
 * Both name + at least one of phone/email is required
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { User, Users, ChevronRight, PawPrint, Mail, AlertTriangle } from "lucide-react";
import useCartStore from "@/store/cartStore";

const inputBase = "w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm font-medium text-[#f5efe6] placeholder:text-[#7c4a1e] focus:outline-none transition-all bg-white/[0.05] border border-[rgba(201,146,42,0.18)] focus:border-[rgba(212,98,42,0.55)]";

export default function GuestInfoForm({ tableNumber, onDone }) {
  const { activateSession, sessionId, customerName: storedName, customerPhone: storedPhone, customerEmail: storedEmail } = useCartStore();

  const [name,    setName]    = useState(storedName  || "");
  const [phone,   setPhone]   = useState(storedPhone ? storedPhone.replace("+91","") : "");
  const [email,   setEmail]   = useState(storedEmail || "");
  const [members, setMembers] = useState(1);
  const [errors,  setErrors]  = useState({});

  const validate = () => {
    const e = {};
    if (!name.trim() || name.trim().length < 2)
      e.name = "Please enter your name (min 2 chars)";
    // Phone: optional but if entered must be valid Indian number
    if (phone && !/^[6-9]\d{9}$/.test(phone.replace(/\s/g, "")))
      e.phone = "Enter a valid 10-digit Indian mobile number";
    // Email: optional but if entered must be valid
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      e.email = "Enter a valid email address";
    // At least phone or email required for tracking
    if (!phone && !email.trim())
      e.contact = "Enter at least your mobile number or email for order tracking";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    activateSession({
      sessionId,
      customerName:  name.trim(),
      customerPhone: phone ? `+91${phone.replace(/\s/g, "")}` : null,
      customerEmail: email.trim() || null,
      memberCount:   members,
    });

    onDone();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5"
      style={{ background:"#0a0603" }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[300px] rounded-full blur-[100px] opacity-15"
          style={{ background:"radial-gradient(ellipse,#d4622a,transparent)" }} />
      </div>

      <motion.div initial={{ opacity:0, y:30, scale:0.96 }} animate={{ opacity:1, y:0, scale:1 }}
        transition={{ duration:0.5, ease:[0.22,1,0.36,1] }}
        className="relative z-10 w-full max-w-sm">

        {/* Header */}
        <div className="text-center mb-8">
          <motion.div animate={{ rotate:[0,-8,8,0] }} transition={{ repeat:Infinity, duration:4, delay:1 }}
            className="text-6xl mb-3 inline-block">🐱</motion.div>
          <h1 className="text-2xl font-bold text-[#f5efe6]"
            style={{ fontFamily:"var(--font-playfair,serif)" }}>Welcome to Beanstalk</h1>
          <p className="text-[#a89070] text-sm mt-1.5">Table {tableNumber} · Quick check-in</p>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-6 space-y-4"
          style={{ background:"linear-gradient(145deg,rgba(45,20,6,0.8),rgba(20,10,3,0.9))", border:"1px solid rgba(201,146,42,0.2)", boxShadow:"0 20px 60px rgba(0,0,0,0.5)" }}>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <div>
              <label className="text-[11px] font-bold tracking-widest uppercase text-[#c9922a] mb-1.5 block">
                Your Name <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c4a1e]" />
                <input type="text" placeholder="Enter your name"
                  value={name}
                  onChange={e => { setName(e.target.value); setErrors(v => ({...v, name:""})); }}
                  className={inputBase} autoComplete="name" />
              </div>
              {errors.name && <p className="text-red-400 text-xs mt-1 ml-1">{errors.name}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="text-[11px] font-bold tracking-widest uppercase text-[#c9922a] mb-1.5 block">
                Mobile Number
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  <span className="text-xs font-bold text-[#a89070]">🇮🇳</span>
                  <span className="text-xs text-[#7c4a1e] font-semibold">+91</span>
                </div>
                <input type="tel" placeholder="Enter your number"
                  value={phone}
                  onChange={e => { setPhone(e.target.value.replace(/[^0-9]/g,"").slice(0,10)); setErrors(v => ({...v, phone:"", contact:""})); }}
                  className="w-full pl-16 pr-4 py-3.5 rounded-2xl text-sm font-medium text-[#f5efe6] placeholder:text-[#7c4a1e] focus:outline-none transition-all bg-white/[0.05] border border-[rgba(201,146,42,0.18)] focus:border-[rgba(212,98,42,0.55)]"
                  inputMode="numeric" autoComplete="tel" />
              </div>
              {errors.phone && <p className="text-red-400 text-xs mt-1 ml-1">{errors.phone}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="text-[11px] font-bold tracking-widest uppercase text-[#c9922a] mb-1.5 block">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c4a1e]" />
                <input type="email" placeholder="Enter your email id"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setErrors(v => ({...v, email:"", contact:""})); }}
                  className={inputBase} autoComplete="email" inputMode="email" />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1 ml-1">{errors.email}</p>}
              {!errors.email && (
                <p className="text-[#7c4a1e] text-[10px] mt-1 ml-1">
                  Order confirmation + tracking link will be sent to your email
                </p>
              )}
            </div>

            {/* Contact error */}
            {errors.contact && (
              <div className="rounded-xl px-3 py-2.5 flex items-start gap-2"
                style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.25)" }}>
                <AlertTriangle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-xs leading-relaxed">{errors.contact}</p>
              </div>
            )}

            {/* Members */}
            <div>
              <label className="text-[11px] font-bold tracking-widest uppercase text-[#c9922a] mb-1.5 block">
                Number of People
              </label>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setMembers(m => Math.max(1,m-1))}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg"
                  style={{ background:"rgba(212,98,42,0.15)", color:"#d4622a" }}>−</button>
                <div className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl"
                  style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,146,42,0.18)" }}>
                  <Users size={16} className="text-[#c9922a]" />
                  <span className="font-black text-[#f5efe6] text-xl">{members}</span>
                  <span className="text-[#a89070] text-xs">{members===1?"person":"people"}</span>
                </div>
                <button type="button" onClick={() => setMembers(m => Math.min(20,m+1))}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg"
                  style={{ background:"rgba(212,98,42,0.15)", color:"#d4622a" }}>+</button>
              </div>
            </div>

            {/* Submit */}
            <motion.button type="submit" whileTap={{ scale:0.97 }}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-white text-base mt-2"
              style={{ background:"linear-gradient(135deg,#d4622a,#f08050)", boxShadow:"0 6px 24px rgba(212,98,42,0.45)" }}>
              <PawPrint size={18} /> Let's Go! <ChevronRight size={18} />
            </motion.button>
          </form>
        </div>

        <p className="text-center text-[#7c4a1e] text-[10px] mt-4 px-4 leading-relaxed">
          Your info is used for billing & order tracking only. We never share it.
        </p>
      </motion.div>
    </div>
  );
}
