"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Plus, Minus, Trash2, ShoppingBag, ChevronRight,
  Loader2, CheckCircle2, AlertTriangle, ExternalLink,
  Share2, Download, Instagram,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import useCartStore from "@/store/cartStore";
import { placePublicOrder } from "@/services/public.service";
import { generateVibeCard } from "@/components/website/VibeCard";

export default function CartDrawer() {
  const {
    items, isOpen, closeCart,
    tableNumber, tableId, qrCodeId, sessionId,
    customerName, customerPhone, customerEmail, memberCount,
    updateQuantity, removeItem, updateNote,
    clearCart, setLastOrder,
  } = useCartStore();

  const [placing,    setPlacing]    = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmed,  setConfirmed]  = useState(false);
  const [orderData,  setOrderData]  = useState(null);
  const [sharingVibe, setSharingVibe] = useState(false);

  // Snapshot items before clearCart (needed for vibe card after order placed)
  const [orderedItems, setOrderedItems] = useState([]);

  const totalPrice = items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const gst        = totalPrice * 0.05;
  const grandTotal = totalPrice + gst;

  /* ── Step 1: open confirm modal ── */
  const handlePlaceOrderClick = () => {
    if (!items.length)         { toast.error("Cart is empty!"); return; }
    if (!tableId || !qrCodeId) { toast.error("Table session expired. Please rescan QR."); return; }
    if (!sessionId)            { toast.error("Session expired. Please rescan the QR code."); return; }
    if (!customerName)         { toast.error("Please fill your details first."); return; }
    setConfirming(true);
  };

  /* ── Step 2: confirmed → call API ── */
  const handleConfirm = async () => {
    setConfirming(false);
    setPlacing(true);
    // Snapshot items before cart is cleared
    const snapshot = items.map(i => ({ name: i.name, quantity: i.quantity }));
    try {
      const order = await placePublicOrder({
        tableId,
        qrCodeId,
        sessionId,
        customerName,
        customerPhone: customerPhone || undefined,
        customerEmail: customerEmail || undefined,
        memberCount:   memberCount   || 1,
        items: items.map(i => ({
          menuItemId: i.id,
          quantity:   i.quantity,
          notes:      i.note || null,
        })),
      });

      setLastOrder(order);
      setOrderData(order);
      setOrderedItems(snapshot);
      setConfirmed(true);
      clearCart();

      toast.success(`Order #${order.orderNumber} placed! 🎉`, {
        description: `₹${Number(order.total).toFixed(0)} · WhatsApp pe tracking link bheja gaya`,
        duration: 6000,
      });
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Something went wrong.";
      toast.error(msg);
    } finally {
      setPlacing(false);
    }
  };

  /* ── Share Vibe Card ── */
  const handleShareVibe = async () => {
    if (!orderData) return;
    setSharingVibe(true);
    try {
      const dataUrl = await generateVibeCard({
        orderNumber:  orderData.orderNumber,
        tableNumber:  orderData.tableNumber,
        customerName: customerName || null,
        items:        orderedItems,
        total:        Number(orderData.total),
      });

      // Convert dataUrl → Blob
      const res   = await fetch(dataUrl);
      const blob  = await res.blob();
      const file  = new File([blob], "beanstalk-vibe.png", { type: "image/png" });

      // Try Web Share API first (works on mobile)
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files:  [file],
          title:  "Chilling at Beanstalk Cat Café 🐱",
          text:   `Just ordered at Beanstalk Cat Café, Jaipur! Order #${orderData.orderNumber} 🐾 #BeanstalkCafe`,
        });
      } else {
        // Desktop fallback — download the image
        const link    = document.createElement("a");
        link.href     = dataUrl;
        link.download = `beanstalk-vibe-${orderData.orderNumber}.png`;
        link.click();
        toast.success("Vibe card downloaded! Share it on Instagram 📸", { duration: 4000 });
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        toast.error("Could not generate vibe card");
      }
    } finally {
      setSharingVibe(false);
    }
  };

  /* ── Reset on close ── */
  const handleClose = () => {
    closeCart();
    setConfirming(false);
    if (confirmed) {
      setConfirmed(false);
      setOrderData(null);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div key="bd"
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50"
            style={{ background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)" }}
          />
        )}
      </AnimatePresence>

      {/* Drawer panels */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile: bottom sheet */}
            <motion.aside key="mobile"
              initial={{ y:"100%" }} animate={{ y:0 }} exit={{ y:"100%" }}
              transition={{ type:"spring", stiffness:340, damping:38 }}
              className="fixed bottom-0 left-0 right-0 z-50 flex flex-col sm:hidden"
              style={{
                maxHeight:"92svh", background:"#0f0704",
                borderRadius:"20px 20px 0 0",
                border:"1px solid rgba(201,146,42,0.15)",
                boxShadow:"0 -20px 60px rgba(0,0,0,0.7)",
              }}>
              <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
                <div className="w-10 h-1 rounded-full" style={{ background:"rgba(201,146,42,0.3)" }} />
              </div>
              <DrawerBody {...{ confirmed, confirming, orderData, items, tableNumber, customerName, memberCount, totalItems, totalPrice, gst, grandTotal, placing, sharingVibe, updateQuantity, removeItem, updateNote, handleClose, handlePlaceOrderClick, handleConfirm, handleShareVibe, setConfirming }} />
            </motion.aside>

            {/* Desktop: right panel */}
            <motion.aside key="desktop"
              initial={{ x:"100%" }} animate={{ x:0 }} exit={{ x:"100%" }}
              transition={{ type:"spring", stiffness:310, damping:34 }}
              className="fixed top-0 right-0 h-full z-50 flex-col hidden sm:flex"
              style={{
                width:"440px", background:"#0f0704",
                borderLeft:"1px solid rgba(201,146,42,0.15)",
                boxShadow:"-20px 0 60px rgba(0,0,0,0.6)",
              }}>
              <DrawerBody {...{ confirmed, confirming, orderData, items, tableNumber, customerName, memberCount, totalItems, totalPrice, gst, grandTotal, placing, sharingVibe, updateQuantity, removeItem, updateNote, handleClose, handlePlaceOrderClick, handleConfirm, handleShareVibe, setConfirming }} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Drawer body (shared) ──────────────────────────────────────────────────── */
function DrawerBody({
  confirmed, confirming, orderData, items, tableNumber, customerName, memberCount,
  totalItems, totalPrice, gst, grandTotal, placing, sharingVibe,
  updateQuantity, removeItem, updateNote,
  handleClose, handlePlaceOrderClick, handleConfirm, handleShareVibe, setConfirming,
}) {
  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 flex-shrink-0"
        style={{ borderBottom:"1px solid rgba(201,146,42,0.12)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background:"linear-gradient(135deg,#d4622a,#f08050)" }}>
            <ShoppingBag size={14} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-[#f5efe6] text-base leading-none"
              style={{ fontFamily:"var(--font-playfair,serif)" }}>
              Your Order
            </p>
            {tableNumber && (
              <p className="text-[10px] font-bold mt-0.5" style={{ color:"#5a9c6a" }}>
                Table {tableNumber} {customerName ? `· ${customerName}` : ""} {memberCount > 1 ? `· ${memberCount} people` : ""}
              </p>
            )}
          </div>
        </div>
        <button onClick={handleClose}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#a89070]"
          style={{ border:"1px solid rgba(201,146,42,0.2)" }}>
          <X size={15} />
        </button>
      </div>

      {/* ── CONFIRMED SUCCESS SCREEN ── */}
      <AnimatePresence>
        {confirmed && orderData && (
          <motion.div
            initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
            className="flex-1 flex flex-col items-center justify-center text-center px-6 py-8 overflow-y-auto"
          >
            <motion.div initial={{ scale:0 }} animate={{ scale:1 }}
              transition={{ type:"spring", stiffness:260, damping:20, delay:0.1 }}>
              <CheckCircle2 size={64} style={{ color:"#5a9c6a" }} />
            </motion.div>

            <h3 className="text-xl font-bold text-[#f5efe6] mt-5 mb-1"
              style={{ fontFamily:"var(--font-playfair,serif)" }}>
              Order Placed! 🎉
            </h3>
            <p className="text-[#c9922a] font-bold text-lg mb-1">#{orderData.orderNumber}</p>
            <p className="text-[#a89070] text-sm mb-1">Table {orderData.tableNumber}</p>
            <p className="text-[#a89070] text-sm mb-6">
              Ready in ~{orderData.estimatedTime} min
            </p>

            {/* WhatsApp notice */}
            <div className="w-full rounded-2xl p-4 mb-5 text-left"
              style={{ background:"rgba(58,107,70,0.12)", border:"1px solid rgba(90,156,106,0.25)" }}>
              <p className="text-xs font-bold text-[#5a9c6a] mb-1">📱 WhatsApp Notification</p>
              <p className="text-xs text-[#a89070] leading-relaxed">
                Tracking link sent to your WhatsApp. You can also track your order using the button below.
              </p>
            </div>

            {/* Track order button */}
            <Link
              href={`/track/${orderData.orderNumber}`}
              onClick={handleClose}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm text-white mb-3 no-underline"
              style={{ background:"linear-gradient(135deg,#d4622a,#f08050)", boxShadow:"0 4px 20px rgba(212,98,42,0.4)" }}
            >
              Track My Order <ExternalLink size={15} />
            </Link>

            {/* ── Instagram Share Vibe Button ── */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleShareVibe}
              disabled={sharingVibe}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm mb-3 disabled:opacity-60"
              style={{
                background: sharingVibe
                  ? "rgba(131,58,180,0.3)"
                  : "linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)",
                boxShadow: sharingVibe ? "none" : "0 4px 20px rgba(131,58,180,0.4)",
                color: "white",
              }}
            >
              {sharingVibe ? (
                <><Loader2 size={16} className="animate-spin" /> Creating Vibe Card…</>
              ) : (
                <>
                  <Share2 size={16} /> Share Your Vibe on Instagram ✨
                </>
              )}
            </motion.button>

            <button onClick={handleClose}
              className="text-[#7c4a1e] text-sm hover:text-[#a89070] transition-colors">
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── DOUBLE CONFIRMATION MODAL ── */}
      <AnimatePresence>
        {confirming && (
          <motion.div
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            className="absolute inset-0 z-10 flex items-end sm:items-center justify-center p-4"
            style={{ background:"rgba(0,0,0,0.75)", backdropFilter:"blur(4px)" }}
          >
            <motion.div
              initial={{ y:40, opacity:0, scale:0.95 }}
              animate={{ y:0, opacity:1, scale:1 }}
              exit={{ y:20, opacity:0 }}
              transition={{ type:"spring", stiffness:320, damping:30 }}
              className="w-full max-w-sm rounded-3xl overflow-hidden"
              style={{ background:"#130a04", border:"1px solid rgba(201,146,42,0.25)" }}
            >
              {/* Warning header */}
              <div className="px-5 pt-5 pb-4 flex items-start gap-3"
                style={{ borderBottom:"1px solid rgba(201,146,42,0.1)" }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background:"rgba(212,98,42,0.15)" }}>
                  <AlertTriangle size={18} className="text-[#d4622a]" />
                </div>
                <div>
                  <p className="font-bold text-[#f5efe6] text-base"
                    style={{ fontFamily:"var(--font-playfair,serif)" }}>
                    Confirm Your Order
                  </p>
                  <p className="text-xs text-[#a89070] mt-0.5">
                    Please review before confirming. Orders cannot be cancelled once placed.
                  </p>
                </div>
              </div>

              {/* Order summary */}
              <div className="px-5 py-4 space-y-2 max-h-56 overflow-y-auto">
                {items.map(item => (
                  <div key={item.id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {item.image && (
                        <img src={item.image} alt={item.name}
                          className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                      )}
                      <span className="text-sm text-[#f5efe6] font-medium truncate">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-[#a89070]">×{item.quantity}</span>
                      <span className="text-sm font-bold" style={{ color:"#c9922a" }}>
                        ₹{(Number(item.price) * item.quantity).toFixed(0)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="px-5 py-3 space-y-1"
                style={{ borderTop:"1px solid rgba(201,146,42,0.1)" }}>
                <div className="flex justify-between text-xs text-[#a89070]">
                  <span>Subtotal</span><span>₹{(totalPrice).toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#7c4a1e]">
                  <span>GST (5%)</span><span>₹{(totalPrice * 0.05).toFixed(0)}</span>
                </div>
                <div className="flex justify-between font-black text-[#f5efe6]">
                  <span style={{ fontFamily:"var(--font-playfair,serif)" }}>Total</span>
                  <span className="text-lg" style={{ fontFamily:"var(--font-playfair,serif)" }}>
                    ₹{(totalPrice * 1.05).toFixed(0)}
                  </span>
                </div>
              </div>

              {/* Non-cancellable notice */}
              <div className="mx-5 mb-4 rounded-xl px-3 py-2"
                style={{ background:"rgba(212,98,42,0.08)", border:"1px solid rgba(212,98,42,0.2)" }}>
                <p className="text-[11px] text-[#d4622a] font-semibold leading-relaxed">
                  ⚠️ Once confirmed, this order cannot be cancelled. Ensure all items are correct.
                </p>
              </div>

              {/* Action buttons */}
              <div className="px-5 pb-5 flex gap-3">
                <button
                  onClick={() => setConfirming(false)}
                  className="flex-1 py-3 rounded-2xl font-semibold text-sm text-[#a89070] transition-colors"
                  style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,146,42,0.15)" }}>
                  Go Back
                </button>
                <motion.button
                  whileTap={{ scale:0.96 }}
                  onClick={handleConfirm}
                  className="flex-1 py-3 rounded-2xl font-bold text-sm text-white"
                  style={{
                    background:"linear-gradient(135deg,#d4622a,#f08050)",
                    boxShadow:"0 4px 20px rgba(212,98,42,0.4)",
                  }}>
                  Yes, Confirm! 🐾
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── ITEMS LIST ── */}
      {!confirmed && (
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          <AnimatePresence>
            {items.length === 0 ? (
              <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
                className="flex flex-col items-center justify-center h-52 text-center">
                <div className="text-5xl mb-3">🛒</div>
                <p className="text-[#a89070] font-semibold text-sm">Cart is empty</p>
                <p className="text-xs text-[#7c4a1e] mt-1">Add something delicious!</p>
              </motion.div>
            ) : (
              items.map(item => (
                <motion.div key={item.id} layout
                  initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }}
                  exit={{ opacity:0, x:30, scale:0.95 }}
                  transition={{ type:"spring", stiffness:300, damping:28 }}
                  className="flex gap-3 rounded-xl p-3"
                  style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(201,146,42,0.1)" }}>
                  {item.image && (
                    <img src={item.image} alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <p className="font-semibold text-[#f5efe6] text-sm leading-tight line-clamp-1">{item.name}</p>
                      <button onClick={() => removeItem(item.id)}
                        className="text-[#7c4a1e] hover:text-red-400 flex-shrink-0 p-0.5">
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <p className="text-sm font-bold mt-0.5" style={{ color:"#c9922a" }}>
                      ₹{(Number(item.price) * item.quantity).toFixed(0)}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#d4622a]"
                        style={{ background:"rgba(212,98,42,0.15)" }}>
                        <Minus size={10} />
                      </button>
                      <span className="w-5 text-center font-black text-[#f5efe6] text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#d4622a]"
                        style={{ background:"rgba(212,98,42,0.15)" }}>
                        <Plus size={10} />
                      </button>
                    </div>
                    <input type="text" placeholder="Special instructions…" value={item.note}
                      onChange={e => updateNote(item.id, e.target.value)}
                      className="mt-1.5 w-full text-[11px] px-2 py-1 rounded-lg text-[#a89070] placeholder:text-[#7c4a1e] focus:outline-none"
                      style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(201,146,42,0.1)" }} />
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── FOOTER ── */}
      {!confirmed && items.length > 0 && (
        <div className="flex-shrink-0 px-4 py-4 space-y-3"
          style={{
            borderTop:"1px solid rgba(201,146,42,0.1)",
            background:"#0a0603",
            paddingBottom:"max(16px, env(safe-area-inset-bottom))",
          }}>
          <div className="space-y-1">
            <div className="flex justify-between text-sm text-[#a89070]">
              <span>Subtotal ({totalItems} item{totalItems > 1 ? "s" : ""})</span>
              <span>₹{totalPrice.toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#7c4a1e]">
              <span>GST (5%)</span>
              <span>₹{gst.toFixed(0)}</span>
            </div>
            <div className="flex justify-between pt-2"
              style={{ borderTop:"1px solid rgba(201,146,42,0.1)" }}>
              <span className="font-bold text-[#f5efe6] text-sm">Total</span>
              <span className="font-black text-[#f5efe6] text-xl"
                style={{ fontFamily:"var(--font-playfair,serif)" }}>
                ₹{grandTotal.toFixed(0)}
              </span>
            </div>
          </div>

          <motion.button
            whileTap={{ scale:0.97 }}
            onClick={handlePlaceOrderClick}
            disabled={placing}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-white text-base disabled:opacity-60"
            style={{
              background: placing ? "rgba(212,98,42,0.5)" : "linear-gradient(135deg,#d4622a,#f08050)",
              boxShadow:  placing ? "none" : "0 6px 24px rgba(212,98,42,0.5)",
            }}>
            {placing
              ? <><Loader2 size={18} className="animate-spin" /> Placing order…</>
              : <>Place Order · ₹{grandTotal.toFixed(0)} <ChevronRight size={18} /></>
            }
          </motion.button>
        </div>
      )}
    </>
  );
}
