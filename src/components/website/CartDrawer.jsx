"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import useCartStore from "@/store/cartStore";

export default function CartDrawer() {
  const { items, isOpen, closeCart, tableNumber, updateQuantity, removeItem, updateNote, clearCart } = useCartStore();
  const totalPrice = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);

  const handlePlaceOrder = async () => {
    if (items.length === 0) { toast.error("Your cart is empty!"); return; }
    const payload = {
      tableNumber,
      items: items.map((i) => ({ menuItemId: i.id, name: i.name, quantity: i.quantity, price: i.price, note: i.note })),
      totalAmount: totalPrice,
    };
    console.log("Order payload:", payload);
    toast.success(`Order placed from Table ${tableNumber}! 🎉`, {
      description: `${totalItems} item${totalItems > 1 ? "s" : ""} · ₹${totalPrice.toFixed(2)}`,
      duration: 4000,
    });
    clearCart();
    closeCart();
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div key="bd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.aside key="drawer"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 310, damping: 34 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[420px] z-50 flex flex-col"
            style={{ background: "#100806", borderLeft: "1px solid rgba(201,146,42,0.15)", boxShadow: "-20px 0 80px rgba(0,0,0,0.6)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid rgba(201,146,42,0.12)" }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #d4622a, #f08050)" }}>
                  <ShoppingBag size={16} className="text-white" />
                </div>
                <div>
                  <h2 className="ws-heading text-lg text-[#f5efe6] leading-none">Your Order</h2>
                  {tableNumber && <p className="text-xs font-bold mt-0.5" style={{ color: "#5a9c6a" }}>Table {tableNumber}</p>}
                </div>
              </div>
              <button onClick={closeCart}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#a89070] hover:text-[#f5efe6] transition-colors"
                style={{ border: "1px solid rgba(201,146,42,0.2)" }}>
                <X size={16} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              <AnimatePresence>
                {items.length === 0 ? (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center h-64 text-center">
                    <motion.div animate={{ rotate: [0, -10, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 3, delay: 1 }}
                      className="text-6xl mb-4">🛒</motion.div>
                    <p className="text-[#a89070] font-semibold">Cart is empty</p>
                    <p className="text-[#7c4a1e] text-sm mt-1">Add something delicious!</p>
                  </motion.div>
                ) : (
                  items.map((item) => (
                    <motion.div key={item.id} layout
                      initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40, scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 300, damping: 28 }}
                      className="rounded-2xl p-4"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,146,42,0.12)" }}
                    >
                      <div className="flex gap-3">
                        {item.image && (
                          <img src={item.image} alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-semibold text-[#f5efe6] text-sm leading-tight">{item.name}</h4>
                            <button onClick={() => removeItem(item.id)}
                              className="text-[#7c4a1e] hover:text-red-400 transition-colors flex-shrink-0">
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <p className="text-sm font-bold mt-0.5" style={{ color: "#c9922a" }}>
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </p>

                          {/* Qty */}
                          <div className="flex items-center gap-2 mt-2">
                            {[
                              { icon: <Minus size={11} />, fn: () => updateQuantity(item.id, item.quantity - 1) },
                              null,
                              { icon: <Plus size={11} />, fn: () => updateQuantity(item.id, item.quantity + 1) },
                            ].map((btn, idx) => btn === null ? (
                              <motion.span key="qty" key={item.quantity} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                                className="w-7 text-center font-black text-[#f5efe6] text-sm">
                                {item.quantity}
                              </motion.span>
                            ) : (
                              <button key={idx} onClick={btn.fn}
                                className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
                                style={{ background: "rgba(212,98,42,0.15)", color: "#d4622a" }}
                                onMouseOver={(e) => e.currentTarget.style.background = "rgba(212,98,42,0.28)"}
                                onMouseOut={(e) => e.currentTarget.style.background = "rgba(212,98,42,0.15)"}>
                                {btn.icon}
                              </button>
                            ))}
                          </div>

                          <input type="text" placeholder="Special instructions..." value={item.note}
                            onChange={(e) => updateNote(item.id, e.target.value)}
                            className="mt-2 w-full text-xs px-2.5 py-1.5 rounded-lg text-[#a89070] placeholder:text-[#7c4a1e] focus:outline-none transition-all"
                            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,146,42,0.12)" }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="px-6 py-5 space-y-4"
                style={{ borderTop: "1px solid rgba(201,146,42,0.12)", background: "#0e0805" }}>
                <div className="flex items-center justify-between">
                  <span className="text-[#a89070] font-medium">Subtotal</span>
                  <span className="ws-heading text-2xl text-[#f5efe6]">₹{totalPrice.toFixed(2)}</span>
                </div>
                <p className="text-xs text-[#7c4a1e]">Taxes & service charges included</p>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={handlePlaceOrder}
                  className="w-full ws-btn flex items-center justify-center gap-2 py-4 text-base">
                  Place Order · ₹{totalPrice.toFixed(2)}
                  <ChevronRight size={18} />
                </motion.button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
