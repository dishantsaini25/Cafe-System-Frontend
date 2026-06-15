"use client";

/**
 * /track/[orderNumber]  — Customer order tracking page
 *
 * • Accessible without login — no auth required
 * • Polls order status every 12 seconds automatically
 * • Shows live status stepper
 * • Shows order items + totals
 * • WhatsApp share button
 * • Works after website is closed and reopened from WhatsApp link
 */

import { useEffect, useState, useCallback, Suspense } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Clock, CheckCircle2, ChefHat, Bell, Smile, XCircle, Share2, ArrowLeft, History, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { getPublicOrderStatus, getOrdersByEmail } from "@/services/public.service";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=200&q=60";

const STATUS_CFG = {
  PENDING:    { icon: Clock,         color: "#c9922a", bg: "rgba(201,146,42,0.12)",  label: "Order Received",   desc: "Your order has been received and will be confirmed shortly." },
  CONFIRMED:  { icon: CheckCircle2,  color: "#5a9c6a", bg: "rgba(90,156,106,0.12)", label: "Order Confirmed",  desc: "Your order is confirmed! Being prepared in the kitchen." },
  IN_KITCHEN: { icon: ChefHat,       color: "#d4622a", bg: "rgba(212,98,42,0.12)",  label: "Being Prepared",  desc: "Our chefs are working on your order. Won't be long!" },
  READY:      { icon: Bell,          color: "#5a9c6a", bg: "rgba(90,156,106,0.15)", label: "Ready to Serve!",  desc: "Your order is ready and being brought to your table." },
  SERVED:     { icon: Smile,         color: "#c9922a", bg: "rgba(201,146,42,0.12)", label: "Served",           desc: "Enjoy your meal! Come back soon. 🐱" },
  CLOSED:     { icon: CheckCircle2,  color: "#5a9c6a", bg: "rgba(90,156,106,0.12)", label: "Completed",        desc: "Thank you for dining with us!" },
  CANCELLED:  { icon: XCircle,       color: "#ef4444", bg: "rgba(239,68,68,0.12)",  label: "Cancelled",        desc: "This order has been cancelled." },
};

const STEPS = ["PENDING","CONFIRMED","IN_KITCHEN","READY","SERVED"];

/* ── Skeleton ── */
function Skeleton() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 px-4"
      style={{ background:"#0a0603" }}>
      <motion.div animate={{ scale:[1,1.12,1], opacity:[0.5,1,0.5] }}
        transition={{ repeat:Infinity, duration:1.8 }} className="text-5xl">🐱</motion.div>
      <p className="text-[#a89070] text-xs tracking-widest uppercase animate-pulse">
        Loading your order…
      </p>
    </div>
  );
}

/* ── Not found ── */
function NotFound({ orderNumber }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ background:"#0a0603" }}>
      <div className="text-6xl mb-5">😿</div>
      <h1 className="text-xl font-bold text-[#f5efe6] mb-2"
        style={{ fontFamily:"var(--font-playfair,serif)" }}>
        Order Not Found
      </h1>
      <p className="text-[#a89070] text-sm mb-6">
        No order found with number <span className="text-[#c9922a] font-bold">#{orderNumber}</span>
      </p>
      <Link href="/" className="px-6 py-3 rounded-full text-sm font-bold text-white no-underline"
        style={{ background:"linear-gradient(135deg,#d4622a,#f08050)" }}>
        Back to Home
      </Link>
    </div>
  );
}

/* ── Main tracking page ── */
function TrackingPageInner() {
  const { orderNumber } = useParams();
  const [order,    setOrder]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(false);
  const [lastPoll, setLastPoll] = useState(null);
  const [polling,  setPolling]  = useState(false);
  const [showHistory,   setShowHistory]   = useState(false);
  const [historyOrders, setHistoryOrders] = useState([]);
  const [historyLoad,   setHistoryLoad]   = useState(false);

  const isTerminal = order && ["SERVED","CLOSED","CANCELLED"].includes(order.status);

  const loadHistory = async () => {
    if (!order?.customerEmail) return;
    setHistoryLoad(true);
    try {
      const data = await getOrdersByEmail(order.customerEmail);
      setHistoryOrders(data || []);
      setShowHistory(true);
    } catch { /* silent */ }
    finally { setHistoryLoad(false); }
  };

  // Reorder link — same QR session menu URL
  const reorderUrl = order
    ? `${window?.location?.origin}/menu?table=${order.tableNumber}&reorder=1`
    : null;

  const fetchOrder = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setPolling(true);
    try {
      const data = await getPublicOrderStatus(orderNumber);
      setOrder(data);
      setError(false);
      setLastPoll(new Date());
    } catch {
      if (!silent) setError(true);
    } finally {
      setLoading(false);
      setPolling(false);
    }
  }, [orderNumber]);

  /* Initial fetch */
  useEffect(() => { fetchOrder(); }, [fetchOrder]);

  /* Poll every 12s until terminal status */
  useEffect(() => {
    if (isTerminal) return;
    const id = setInterval(() => fetchOrder(true), 12000);
    return () => clearInterval(id);
  }, [fetchOrder, isTerminal]);

  if (loading) return <Skeleton />;
  if (error || !order) return <NotFound orderNumber={orderNumber} />;

  const cfg         = STATUS_CFG[order.status] || STATUS_CFG.PENDING;
  const StatusIcon  = cfg.icon;
  const currentStep = STEPS.indexOf(order.status);

  const shareWhatsApp = () => {
    const url  = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Track my Beanstalk order #${order.orderNumber}: `);
    window.open(`https://wa.me/?text=${text}${url}`, "_blank");
  };

  return (
    <div className="min-h-screen pb-20" style={{ background:"#0a0603" }}>

      {/* Top bar */}
      <div className="sticky top-0 z-30 px-4 py-3 flex items-center justify-between"
        style={{ background:"rgba(10,6,3,0.97)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(201,146,42,0.1)" }}>
        <Link href="/" className="flex items-center gap-2 text-[#a89070] hover:text-[#f5efe6] transition-colors no-underline">
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Home</span>
        </Link>
        <p className="text-sm font-bold text-[#f5efe6]"
          style={{ fontFamily:"var(--font-playfair,serif)" }}>
          Order #{order.orderNumber}
        </p>
        <button onClick={() => fetchOrder(true)} disabled={polling}
          className="flex items-center gap-1.5 text-xs text-[#a89070] hover:text-[#c9922a] transition-colors">
          <RefreshCw size={14} className={polling ? "animate-spin" : ""} />
          {polling ? "..." : "Refresh"}
        </button>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-6">

        {/* Status card */}
        <motion.div
          key={order.status}
          initial={{ opacity:0, y:16 }}
          animate={{ opacity:1, y:0 }}
          className="rounded-3xl p-6 mb-5 text-center"
          style={{ background:cfg.bg, border:`1px solid ${cfg.color}30` }}
        >
          <motion.div
            animate={order.status === "IN_KITCHEN" ? { rotate:[0,10,-10,0] } : {}}
            transition={{ repeat:Infinity, duration:2 }}
            className="inline-flex w-16 h-16 rounded-full items-center justify-center mb-4"
            style={{ background:`${cfg.color}20` }}
          >
            <StatusIcon size={32} style={{ color:cfg.color }} />
          </motion.div>

          <h2 className="text-2xl font-bold text-[#f5efe6] mb-1"
            style={{ fontFamily:"var(--font-playfair,serif)" }}>
            {cfg.label}
          </h2>
          <p className="text-[#a89070] text-sm leading-relaxed">{cfg.desc}</p>

          {/* Live pulse for active orders */}
          {!isTerminal && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ background:cfg.color }} />
              <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color:cfg.color }}>
                Live Tracking
              </span>
            </div>
          )}
        </motion.div>

        {/* Progress stepper */}
        {order.status !== "CANCELLED" && (
          <div className="rounded-2xl p-5 mb-5"
            style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(201,146,42,0.12)" }}>
            <div className="flex items-center justify-between relative">
              {/* connecting line */}
              <div className="absolute left-0 right-0 top-5 h-0.5 mx-8"
                style={{ background:"rgba(201,146,42,0.15)" }} />
              <div className="absolute left-0 top-5 h-0.5 mx-8 transition-all duration-700"
                style={{
                  background:"linear-gradient(90deg,#d4622a,#c9922a)",
                  width:`${Math.max(0, (currentStep / (STEPS.length - 1)) * 100)}%`,
                  maxWidth:"calc(100% - 4rem)",
                }} />

              {STEPS.map((step, i) => {
                const done    = i <= currentStep;
                const current = i === currentStep;
                const scfg    = STATUS_CFG[step];
                const SIcon   = scfg.icon;
                return (
                  <div key={step} className="flex flex-col items-center gap-1.5 relative z-10">
                    <motion.div
                      animate={current ? { scale:[1,1.1,1] } : {}}
                      transition={{ repeat:Infinity, duration:2 }}
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{
                        background: done ? (current ? "linear-gradient(135deg,#d4622a,#f08050)" : "rgba(90,156,106,0.3)") : "rgba(255,255,255,0.05)",
                        border: done ? "none" : "1px solid rgba(201,146,42,0.2)",
                        boxShadow: current ? "0 4px 16px rgba(212,98,42,0.4)" : "none",
                      }}>
                      <SIcon size={16} style={{ color: done ? "white" : "#7c4a1e" }} />
                    </motion.div>
                    <span className="text-[9px] font-semibold text-center leading-tight"
                      style={{ color: done ? (current ? "#f08050" : "#5a9c6a") : "#7c4a1e", maxWidth:"48px" }}>
                      {scfg.label.split(" ")[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Order info */}
        <div className="rounded-2xl p-5 mb-5"
          style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(201,146,42,0.12)" }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-bold tracking-widest uppercase text-[#c9922a]">Order Details</p>
            <span className="text-xs text-[#7c4a1e]">
              {new Date(order.createdAt).toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" })}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[#a89070]">Table</span>
              <span className="font-bold text-[#f5efe6]">Table {order.tableNumber}</span>
            </div>
            {order.customerName && (
              <div className="flex justify-between text-sm">
                <span className="text-[#a89070]">Guest</span>
                <span className="font-bold text-[#f5efe6]">{order.customerName}</span>
              </div>
            )}
            {order.memberCount > 1 && (
              <div className="flex justify-between text-sm">
                <span className="text-[#a89070]">People</span>
                <span className="font-bold text-[#f5efe6]">{order.memberCount}</span>
              </div>
            )}
          </div>
        </div>

        {/* Items */}
        <div className="rounded-2xl p-5 mb-5"
          style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(201,146,42,0.12)" }}>
          <p className="text-xs font-bold tracking-widest uppercase text-[#c9922a] mb-4">Items Ordered</p>
          <div className="space-y-3">
            {order.items?.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                {item.image && (
                  <img src={item.image || FALLBACK_IMG} alt={item.name} onError={e => { e.currentTarget.src = FALLBACK_IMG; }}
                    className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#f5efe6] text-sm truncate">{item.name}</p>
                  {item.notes && <p className="text-[11px] text-[#7c4a1e] mt-0.5">{item.notes}</p>}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-[#a89070]">×{item.quantity}</p>
                  <p className="text-sm font-bold" style={{ color:"#c9922a" }}>₹{Number(item.subtotal).toFixed(0)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="mt-4 pt-3 space-y-1.5"
            style={{ borderTop:"1px solid rgba(201,146,42,0.1)" }}>
            <div className="flex justify-between text-xs text-[#a89070]">
              <span>Subtotal</span><span>₹{Number(order.subtotal).toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#7c4a1e]">
              <span>GST (5%)</span><span>₹{Number(order.tax).toFixed(0)}</span>
            </div>
            <div className="flex justify-between pt-1"
              style={{ borderTop:"1px solid rgba(201,146,42,0.1)" }}>
              <span className="font-black text-[#f5efe6]"
                style={{ fontFamily:"var(--font-playfair,serif)" }}>Total</span>
              <span className="font-black text-xl text-[#f5efe6]"
                style={{ fontFamily:"var(--font-playfair,serif)" }}>
                ₹{Number(order.total).toFixed(0)}
              </span>
            </div>
          </div>
        </div>

        {/* Share + last update */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={shareWhatsApp}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all"
            style={{ background:"rgba(37,211,102,0.12)", border:"1px solid rgba(37,211,102,0.25)", color:"#25d366" }}>
            <Share2 size={15} />
            Share on WhatsApp
          </button>

          {lastPoll && (
            <p className="text-[10px] text-[#7c4a1e]">
              Updated {new Date(lastPoll).toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" })}
            </p>
          )}
        </div>

        {/* Order More + History buttons */}
        <div className="space-y-3 mb-4">
          {/* Order more items — only while session active (not CLOSED) */}
          {order.status !== "CLOSED" && order.status !== "CANCELLED" && (
            <a href={`/menu?table=${order.tableNumber}`}
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-sm no-underline transition-all"
              style={{
                background:"linear-gradient(135deg,#d4622a,#f08050)",
                boxShadow:"0 4px 20px rgba(212,98,42,0.4)",
                color:"white",
              }}>
              <ShoppingCart size={16} />
              Order More Items
            </a>
          )}

          {/* View order history — only if email was provided */}
          {order.customerEmail && (
            <button
              onClick={loadHistory}
              disabled={historyLoad}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-semibold text-sm transition-all"
              style={{
                background:"rgba(255,255,255,0.05)",
                border:"1px solid rgba(201,146,42,0.2)",
                color:"#a89070",
              }}>
              {historyLoad
                ? <><RefreshCw size={14} className="animate-spin" /> Loading history…</>
                : <><History size={14} /> My Order History</>
              }
            </button>
          )}
        </div>

        {/* Order history list */}
        {showHistory && historyOrders.length > 0 && (
          <div className="rounded-2xl overflow-hidden mb-4"
            style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(201,146,42,0.12)" }}>
            <div className="px-5 py-3 flex items-center justify-between"
              style={{ borderBottom:"1px solid rgba(201,146,42,0.1)" }}>
              <p className="text-xs font-bold tracking-widest uppercase" style={{ color:"#c9922a" }}>
                Your Past Orders ({historyOrders.length})
              </p>
              <p className="text-xs" style={{ color:"#7c4a1e" }}>
                Total: ₹{historyOrders.reduce((s,o)=>s+Number(o.total||0),0).toFixed(0)}
              </p>
            </div>
            <div className="divide-y" style={{ borderColor:"rgba(201,146,42,0.08)" }}>
              {historyOrders.map(o => (
                <div key={o.orderId} className="px-5 py-3">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <p className="text-xs font-bold text-[#f5efe6]">{o.orderNumber}</p>
                      <p className="text-[10px] text-[#7c4a1e] mt-0.5">
                        {new Date(o.createdAt).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" })}
                        {" · "}Table {o.tableNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black" style={{ color:"#c9922a" }}>₹{Number(o.total).toFixed(0)}</p>
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                        o.status==="CLOSED"     ? "bg-gray-700/50 text-gray-400" :
                        o.status==="CANCELLED"  ? "bg-red-900/30 text-red-400" :
                        "bg-green-900/30 text-green-400"
                      }`}>{o.status}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#a89070] line-clamp-1">
                    {o.items?.map(i=>`${i.quantity}x ${i.name}`).join(", ")}
                  </p>
                  <a href={o.trackingUrl}
                    className="text-[10px] no-underline mt-1 inline-block"
                    style={{ color:"#d4622a" }}>
                    View details →
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Beanstalk branding */}
        <div className="text-center py-6">
          <p className="text-2xl mb-1">🐱</p>
          <p className="text-xs text-[#7c4a1e]">Beanstalk Cat Café · Jaipur</p>
        </div>
      </div>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <TrackingPageInner />
    </Suspense>
  );
}
