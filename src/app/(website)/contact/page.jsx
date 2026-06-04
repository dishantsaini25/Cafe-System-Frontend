"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { MapPin, Phone, Mail, Clock, Send, AtSign, MessageCircle, Heart } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  subject: z.string().min(4, "Subject must be at least 4 characters"),
  message: z.string().min(20, "Message must be at least 20 characters"),
});

const INFO = [
  { icon: <MapPin size={20} />, label: "Location", value: "C-12, MI Road, Jaipur 302001", sub: "5 min from Ajmer Road Metro", color: "#d4622a" },
  { icon: <Phone size={20} />, label: "Phone", value: "+91 98765 43210", sub: "Mon–Sun, 9 AM – 9 PM", color: "#c9922a" },
  { icon: <Mail size={20} />, label: "Email", value: "hello@beanstalk.cafe", sub: "We reply within 24 hrs", color: "#3a6b46" },
  { icon: <Clock size={20} />, label: "Hours", value: "9:00 AM – 9:00 PM", sub: "Open all 7 days", color: "#d4622a" },
];

export default function ContactPage() {
  const infoRef = useRef(null);
  const formRef = useRef(null);
  const infoInView = useInView(infoRef, { once: true, margin: "-80px" });
  const formInView = useInView(formRef, { once: true, margin: "-80px" });
  const [sending, setSending] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async () => {
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    toast.success("Message sent! We'll be in touch soon 🐱");
    reset();
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-32 pb-20 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] blur-[140px] opacity-12 rounded-full"
            style={{ background: "radial-gradient(ellipse, #c9922a, transparent)" }} />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="text-xs font-bold text-[#c9922a] tracking-[0.25em] uppercase mb-5 block">Get In Touch</span>
            <h1 className="ws-heading text-6xl sm:text-7xl text-[#f5efe6] mb-4">
              Say <span className="ws-gradient-text">Hello</span>
            </h1>
            <p className="text-[#a89070] text-lg">We'd love to hear from you — whether it's a reservation, a cat question, or just a hello.</p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="ws-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-14">
            {/* Info */}
            <div ref={infoRef} className="lg:col-span-2 space-y-4">
              <motion.div initial={{ opacity: 0, y: 30 }} animate={infoInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7 }} className="mb-8">
                <h2 className="ws-heading text-3xl text-[#f5efe6] mb-2">Visit Us</h2>
                <p className="text-[#a89070]">We're always happy to see new faces — and our cats even more so.</p>
              </motion.div>

              {INFO.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -30 }}
                  animate={infoInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="ws-card p-5 flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${item.color}18`, color: item.color }}>
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-[#7c4a1e] uppercase tracking-[0.2em] mb-0.5">{item.label}</p>
                    <p className="font-semibold text-[#f5efe6] text-sm">{item.value}</p>
                    <p className="text-xs text-[#a89070] mt-0.5">{item.sub}</p>
                  </div>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={infoInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.45 }}
                className="ws-card p-5"
              >
                <p className="text-[9px] font-bold text-[#7c4a1e] uppercase tracking-[0.2em] mb-3">Follow the cats</p>
                <div className="flex gap-3">
                  {[{ icon: <AtSign size={16} />, label: "@beanstalk.cafe", color: "#d4622a" },
                    { icon: <MessageCircle size={16} />, label: "WhatsApp", color: "#3a6b46" }]
                    .map((s) => (
                      <button key={s.label}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#a89070] hover:text-[#f5efe6] transition-colors"
                        style={{ border: "1px solid rgba(201,146,42,0.15)" }}>
                        <span style={{ color: s.color }}>{s.icon}</span>{s.label}
                      </button>
                    ))}
                </div>
              </motion.div>
            </div>

            {/* Form */}
            <div ref={formRef} className="lg:col-span-3">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={formInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.9 }}
                className="ws-card-elevated p-8 sm:p-10"
                style={{ boxShadow: "0 0 60px rgba(201,146,42,0.08)" }}
              >
                <h2 className="ws-heading text-3xl text-[#f5efe6] mb-1">Send a message</h2>
                <p className="text-[#a89070] text-sm mb-8">Fill in the form and we'll reply soon.</p>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {[
                      { field: "name", label: "Your Name", placeholder: "Priya Sharma", type: "text" },
                      { field: "email", label: "Email Address", placeholder: "priya@example.com", type: "email" },
                    ].map(({ field, label, placeholder, type }) => (
                      <div key={field}>
                        <label className="text-[9px] font-bold text-[#7c4a1e] uppercase tracking-[0.2em] mb-2 block">{label}</label>
                        <input {...register(field)} type={type} placeholder={placeholder}
                          className="w-full px-4 py-3 rounded-xl text-[#f5efe6] text-sm placeholder:text-[#7c4a1e] focus:outline-none transition-all"
                          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,146,42,0.15)" }}
                          onFocus={(e) => e.target.style.borderColor = "rgba(212,98,42,0.5)"}
                          onBlur={(e) => e.target.style.borderColor = "rgba(201,146,42,0.15)"}
                        />
                        {errors[field] && <p className="text-red-400 text-xs mt-1">{errors[field].message}</p>}
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-[#7c4a1e] uppercase tracking-[0.2em] mb-2 block">Subject</label>
                    <input {...register("subject")} placeholder="Reservation inquiry / General question"
                      className="w-full px-4 py-3 rounded-xl text-[#f5efe6] text-sm placeholder:text-[#7c4a1e] focus:outline-none transition-all"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,146,42,0.15)" }}
                      onFocus={(e) => e.target.style.borderColor = "rgba(212,98,42,0.5)"}
                      onBlur={(e) => e.target.style.borderColor = "rgba(201,146,42,0.15)"}
                    />
                    {errors.subject && <p className="text-red-400 text-xs mt-1">{errors.subject.message}</p>}
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-[#7c4a1e] uppercase tracking-[0.2em] mb-2 block">Message</label>
                    <textarea {...register("message")} rows={5} placeholder="Tell us how we can help, or share your favourite cat memory..."
                      className="w-full px-4 py-3 rounded-xl text-[#f5efe6] text-sm placeholder:text-[#7c4a1e] focus:outline-none transition-all resize-none"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,146,42,0.15)" }}
                      onFocus={(e) => e.target.style.borderColor = "rgba(212,98,42,0.5)"}
                      onBlur={(e) => e.target.style.borderColor = "rgba(201,146,42,0.15)"}
                    />
                    {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message.message}</p>}
                  </div>

                  <motion.button type="submit" disabled={sending}
                    whileHover={{ scale: sending ? 1 : 1.02 }}
                    whileTap={{ scale: sending ? 1 : 0.97 }}
                    className="w-full ws-btn flex items-center justify-center gap-2 py-4 text-base disabled:opacity-60"
                  >
                    {sending ? (
                      <>
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white" />
                        Sending…
                      </>
                    ) : (
                      <><Send size={17} /> Send Message</>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl overflow-hidden relative"
            style={{ height: "280px", border: "1px solid rgba(201,146,42,0.15)" }}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center"
              style={{ background: "linear-gradient(135deg, #1a0f05, #3d2009)" }}>
              <MapPin size={36} className="mb-3" style={{ color: "#d4622a" }} />
              <p className="ws-heading text-2xl text-[#f5efe6] mb-1">C-12, MI Road</p>
              <p className="text-[#a89070]">Jaipur, Rajasthan 302001</p>
              <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer"
                className="mt-5 ws-btn text-sm px-7 py-3 no-underline">
                Open in Google Maps
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-[#c9922a]/10 py-10 text-center text-[#3d2009] text-sm">
        <p className="flex items-center justify-center gap-1">
          Made with <Heart size={11} className="fill-current" style={{ color: "#d4622a" }} /> in Jaipur · Beanstalk Cat Café © 2024
        </p>
      </footer>
    </div>
  );
}
