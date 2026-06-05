"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Plus, Minus, Trash2, ShoppingBag,
  ChevronRight, Loader2, CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import useCartStore from "@/store/cartStore";
import { placePublicOrder } from "@/services/public.service";

export default function CartDrawer() {
  const {
    items, isOpen, closeCart,
    tableNumber, tableId, qrCodeId,
    updateQuantity, removeItem, updateNote,
    clearCart, setLastOrder,
  } = useCartStore();

  const [placing, setPlacing]   = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const totalPrice = items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);

  /* ── Place Order ─────────────────────────────────────────────────────── */
  const handlePlaceOrder = async () => {
    if (items.length === 0) { toast.error("Your cart is empty!"); return; }
    if (!tableId || !qrCodeId) {
      toast.error("Table session expired. Please rescan the QR code.");
      return;
    }

    setPlacing(true);
    try {
      const payload = {
        tableId,
        qrCodeId,
        items: items.map((i) => ({
          menuItemId: i.id,
          quantity:   i.quantity,
          notes:      i.note || null,
        })),
      };

      const order = await placePublicOrder(payload);

      // Store for confirmation screen
      setLastOrder(order);
      setConfirmed(true);

      toast.success(`Order #${order.orderNumber} placed! 🎉`, {
        description: `${totalItems} item${totalItems > 1 ? "s" : ""} · ₹${Number(order.total).toFixed(2)}`,
        duration: 5000,
      });

      clearCart();

      // Auto-close drawer after 2.5s
      setTimeout(() => {
        setConfirmed(false);
        closeCart();
      }, 2500);

    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Something went wrong. Please try again.";
      toast.error(msg);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      {/* ── Backdrop ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="bd"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50"
            style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
          />
        )}
      </AnimatePresence>

      {/* ── Drawer panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 310, damping: 34 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[430px] z-50 flex flex-col"
            style={{
              background: "#100806",
              borderLeft: "1px solid rgba(201,146,42,0.15)",
              boxShadow: "-24px 0 80px rgba(0,0,0,0.6)",
            }}
          >
            {/* ── Header ── */}
            <div
              className="flex items-center justify-between px-6 py-5"
              style={{ borderBottom: "1px solid rgba(201,146,42,0.12)" }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #d4622a, #f08050)" }}
                >
                  <ShoppingBag size={16} className="text-white" />
                </div>
                <div>
                  <h2
                    className="font-bold text-[#f5efe6] text-lg leading-none"
                    style={{ fontFamily: "var(--font-playfair, serif)" }}
                  >
                    Your Order
                  </h2>
                  {tableNumber && (
                    <p className="text-xs font-bold mt-0.5" style={{ color: "#5a9c6a" }}>
                      Table {tableNumber}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={closeCart}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#a89070] hover:text-[#f5efe6] transition-colors"
                style={{ border: "1px solid rgba(201,146,42,0.2)" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* ── Confirmed state ── */}
            <AnimatePresence>
              {confirmed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center text-center px-8"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
                  >
                    <CheckCircle2 size={72} style={{ color: "#5a9c6a" }} />
                  </motion.div>
                  <h3
                    className="text-2xl font-bold text-[#f5efe6] mt-5 mb-2"
                    style={{ fontFamily: "var(--font-playfair, serif)" }}
                  >
                    Order Placed!
                  </h3>
                  <p className="text-[#a89070] text-sm leading-relaxed">
                    Sit tight 🐱 — your order is with the kitchen.
                    <br />
                    We'll bring it to Table {tableNumber}.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Items list ── */}
            {!confirmed && (
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
                <AnimatePresence>
                  {items.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center h-64 text-center"
                    >
                      <motion.div
                        animate={{ rotate: [0, -10, 10, -10, 0] }}
                        transition={{ repeat: Infinity, duration: 3, delay: 1 }}
                        className="text-6xl mb-4"
                      >
                        🛒
                      </motion.div>
                      <p className="text-[#a89070] font-semibold">Cart is empty</p>
                      <p className="text-xs text-[#7c4a1e] mt-1">
                        Add something delicious!
                      </p>
                    </motion.div>
                  ) : (
                    items.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300, damping: 28 }}
                        className="rounded-2xl p-4"
                        style={{
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(201,146,42,0.12)",
                        }}
                      >
                        <div className="flex gap-3">
                          {/* thumbnail */}
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                            />
                          )}

                          <div className="flex-1 min-w-0">
                            {/* name + delete */}
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-semibold text-[#f5efe6] text-sm leading-tight">
                                {item.name}
                              </h4>
                              <button
                                onClick={() => removeItem(item.id)}
                                className="text-[#7c4a1e] hover:text-red-400 transition-colors flex-shrink-0"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>

                            {/* line price */}
                            <p className="text-sm font-bold mt-0.5" style={{ color: "#c9922a" }}>
                              ₹{(Number(item.price) * item.quantity).toFixed(2)}
                            </p>

                            {/* qty controls */}
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
                                style={{ background: "rgba(212,98,42,0.15)", color: "#d4622a" }}
                              >
                                <Minus size={11} />
                              </button>
                              <motion.span
                                key={item.quantity}
                                initial={{ scale: 1.3 }}
                                animate={{ scale: 1 }}
                                className="w-7 text-center font-black text-[#f5efe6] text-sm"
                              >
                                {item.quantity}
                              </motion.span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
                                style={{ background: "rgba(212,98,42,0.15)", color: "#d4622a" }}
                              >
                                <Plus size={11} />
                              </button>
                            </div>

                            {/* special instructions */}
                            <input
                              type="text"
                              placeholder="Special instructions…"
                              value={item.note}
                              onChange={(e) => updateNote(item.id, e.target.value)}
                              className="mt-2 w-full text-xs px-2.5 py-1.5 rounded-lg text-[#a89070] placeholder:text-[#7c4a1e] focus:outline-none"
                              style={{
                                background: "rgba(255,255,255,0.04)",
                                border: "1px solid rgba(201,146,42,0.12)",
                              }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* ── Footer ── */}
            {!confirmed && items.length > 0 && (
              <div
                className="px-6 py-5 space-y-4"
                style={{ borderTop: "1px solid rgba(201,146,42,0.12)", background: "#0e0805" }}
              >
                {/* totals */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm text-[#a89070]">
                    <span>Subtotal ({totalItems} item{totalItems > 1 ? "s" : ""})</span>
                    <span>₹{totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#7c4a1e]">
                    <span>GST (5%)</span>
                    <span>₹{(totalPrice * 0.05).toFixed(2)}</span>
                  </div>
                  <div
                    className="flex justify-between pt-2"
                    style={{ borderTop: "1px solid rgba(201,146,42,0.1)" }}
                  >
                    <span
                      className="font-bold text-[#f5efe6]"
                      style={{ fontFamily: "var(--font-playfair, serif)" }}
                    >
                      Total
                    </span>
                    <span
                      className="text-2xl font-bold text-[#f5efe6]"
                      style={{ fontFamily: "var(--font-playfair, serif)" }}
                    >
                      ₹{(totalPrice * 1.05).toFixed(2)}
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-[#7c4a1e]">
                  GST included · paid at checkout
                </p>

                <motion.button
                  whileHover={{ scale: placing ? 1 : 1.02 }}
                  whileTap={{ scale: placing ? 1 : 0.97 }}
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-full font-bold text-base text-white disabled:opacity-70 transition-all"
                  style={{
                    background: placing
                      ? "rgba(212,98,42,0.6)"
                      : "linear-gradient(135deg, #d4622a, #f08050)",
                    boxShadow: placing ? "none" : "0 6px 30px rgba(212,98,42,0.45)",
                  }}
                >
                  {placing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Placing order…
                    </>
                  ) : (
                    <>
                      Place Order · ₹{(totalPrice * 1.05).toFixed(2)}
                      <ChevronRight size={18} />
                    </>
                  )}
                </motion.button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
