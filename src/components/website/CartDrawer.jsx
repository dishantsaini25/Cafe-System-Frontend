"use client";
/**
 * CartDrawer — mobile-first
 * Mobile:  slides up from bottom (full width, 90vh)
 * Desktop: slides in from right (430px)
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, ChevronRight, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import useCartStore from "@/store/cartStore";
import { placePublicOrder } from "@/services/public.service";

export default function CartDrawer() {
  const { items, isOpen, closeCart, tableNumber, tableId, qrCodeId,
    updateQuantity, removeItem, updateNote, clearCart, setLastOrder } = useCartStore();

  const [placing,   setPlacing]   = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const totalPrice = items.reduce((s,i) => s + Number(i.price)*i.quantity, 0);
  const totalItems = items.reduce((s,i) => s + i.quantity, 0);
  const gst        = totalPrice * 0.05;
  const grandTotal = totalPrice + gst;

  const handlePlaceOrder = async () => {
    if (!items.length) { toast.error("Cart is empty!"); return; }
    if (!tableId || !qrCodeId) { toast.error("Table session expired. Rescan QR."); return; }

    setPlacing(true);
    try {
      const order = await placePublicOrder({
        tableId, qrCodeId,
        items: items.map(i => ({ menuItemId:i.id, quantity:i.quantity, notes:i.note||null })),
      });
      setLastOrder(order);
      setConfirmed(true);
      toast.success(`Order #${order.orderNumber} placed! 🎉`, {
        description:`${totalItems} item${totalItems>1?"s":""} · ₹${Number(order.total).toFixed(0)}`,
        duration:5000,
      });
      clearCart();
      setTimeout(() => { setConfirmed(false); closeCart(); }, 3000);
    } catch(err) {
      toast.error(err?.response?.data?.message || err?.message || "Something went wrong.");
    } finally { setPlacing(false); }
  };

  return (
    <>
      {/* backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div key="bd" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={closeCart} className="fixed inset-0 z-50"
            style={{ background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)" }} />
        )}
      </AnimatePresence>

      {/* drawer — bottom sheet on mobile, right panel on sm+ */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile: bottom sheet */}
            <motion.aside key="mobile-drawer"
              initial={{ y:"100%" }} animate={{ y:0 }} exit={{ y:"100%" }}
              transition={{ type:"spring", stiffness:340, damping:38 }}
              className="fixed bottom-0 left-0 right-0 z-50 flex flex-col sm:hidden"
              style={{
                maxHeight:"90svh",
                background:"#0f0704",
                borderRadius:"20px 20px 0 0",
                border:"1px solid rgba(201,146,42,0.15)",
                boxShadow:"0 -20px 60px rgba(0,0,0,0.7)",
              }}>
              {/* handle */}
              <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
                <div className="w-10 h-1 rounded-full" style={{ background:"rgba(201,146,42,0.3)" }} />
              </div>
              <DrawerContent {...{ confirmed, items, tableNumber, totalItems, totalPrice, gst, grandTotal, placing, updateQuantity, removeItem, updateNote, closeCart, handlePlaceOrder }} />
            </motion.aside>

            {/* Desktop: right panel */}
            <motion.aside key="desktop-drawer"
              initial={{ x:"100%" }} animate={{ x:0 }} exit={{ x:"100%" }}
              transition={{ type:"spring", stiffness:310, damping:34 }}
              className="fixed top-0 right-0 h-full z-50 flex-col hidden sm:flex"
              style={{
                width:"430px",
                background:"#0f0704",
                borderLeft:"1px solid rgba(201,146,42,0.15)",
                boxShadow:"-20px 0 60px rgba(0,0,0,0.6)",
              }}>
              <DrawerContent {...{ confirmed, items, tableNumber, totalItems, totalPrice, gst, grandTotal, placing, updateQuantity, removeItem, updateNote, closeCart, handlePlaceOrder }} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Shared drawer body ── */
function DrawerContent({ confirmed, items, tableNumber, totalItems, totalPrice, gst, grandTotal, placing, updateQuantity, removeItem, updateNote, closeCart, handlePlaceOrder }) {
  return (
    <>
      {/* header */}
      <div className="flex items-center justify-between px-5 py-3.5 flex-shrink-0"
        style={{ borderBottom:"1px solid rgba(201,146,42,0.12)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background:"linear-gradient(135deg,#d4622a,#f08050)" }}>
            <ShoppingBag size={14} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-[#f5efe6] text-base leading-none"
              style={{ fontFamily:"var(--font-playfair,serif)" }}>Your Order</p>
            {tableNumber && (
              <p className="text-[10px] font-bold mt-0.5" style={{ color:"#5a9c6a" }}>Table {tableNumber}</p>
            )}
          </div>
        </div>
        <button onClick={closeCart}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#a89070]"
          style={{ border:"1px solid rgba(201,146,42,0.2)" }}>
          <X size={15} />
        </button>
      </div>

      {/* confirmed state */}
      <AnimatePresence>
        {confirmed && (
          <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
            className="flex-1 flex flex-col items-center justify-center text-center px-8 py-10">
            <motion.div initial={{ scale:0 }} animate={{ scale:1 }}
              transition={{ type:"spring", stiffness:260, damping:20, delay:0.1 }}>
              <CheckCircle2 size={64} style={{ color:"#5a9c6a" }} />
            </motion.div>
            <h3 className="text-xl font-bold text-[#f5efe6] mt-5 mb-2"
              style={{ fontFamily:"var(--font-playfair,serif)" }}>
              Order Placed! 🎉
            </h3>
            <p className="text-[#a89070] text-sm leading-relaxed">
              Sit tight — your order is with the kitchen.
              <br/>We'll bring it to Table {tableNumber}.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* items */}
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
            ) : items.map(item => (
              <motion.div key={item.id} layout
                initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:30, scale:0.95 }}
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
                    ₹{(Number(item.price)*item.quantity).toFixed(0)}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <button onClick={() => updateQuantity(item.id, item.quantity-1)}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[#d4622a]"
                      style={{ background:"rgba(212,98,42,0.15)" }}>
                      <Minus size={10} />
                    </button>
                    <span className="w-5 text-center font-black text-[#f5efe6] text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity+1)}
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
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* footer */}
      {!confirmed && items.length > 0 && (
        <div className="flex-shrink-0 px-4 py-4 space-y-3"
          style={{ borderTop:"1px solid rgba(201,146,42,0.1)", background:"#0a0603", paddingBottom:"max(16px, env(safe-area-inset-bottom))" }}>
          <div className="space-y-1">
            <div className="flex justify-between text-sm text-[#a89070]">
              <span>Subtotal ({totalItems} item{totalItems>1?"s":""})</span>
              <span>₹{totalPrice.toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#7c4a1e]">
              <span>GST (5%)</span>
              <span>₹{gst.toFixed(0)}</span>
            </div>
            <div className="flex justify-between pt-2" style={{ borderTop:"1px solid rgba(201,146,42,0.1)" }}>
              <span className="font-bold text-[#f5efe6] text-sm">Total</span>
              <span className="font-black text-[#f5efe6] text-xl"
                style={{ fontFamily:"var(--font-playfair,serif)" }}>
                ₹{grandTotal.toFixed(0)}
              </span>
            </div>
          </div>
          <motion.button whileTap={{ scale:0.97 }} onClick={handlePlaceOrder} disabled={placing}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-white text-base disabled:opacity-60"
            style={{ background:placing?"rgba(212,98,42,0.5)":"linear-gradient(135deg,#d4622a,#f08050)", boxShadow:placing?"none":"0 6px 24px rgba(212,98,42,0.5)" }}>
            {placing ? (
              <><Loader2 size={18} className="animate-spin" /> Placing order…</>
            ) : (
              <>Place Order · ₹{grandTotal.toFixed(0)} <ChevronRight size={18}/></>
            )}
          </motion.button>
        </div>
      )}
    </>
  );
}
