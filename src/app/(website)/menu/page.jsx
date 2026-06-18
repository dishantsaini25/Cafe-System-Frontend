"use client";
/**
 * /menu — QR customer menu page
 *
 * FLOW on every page load:
 *
 *   1. Read ?qr + ?table from URL
 *   2. Validate QR → get { id, number, status, isOccupied }
 *   3. Call checkIn({ qrCodeId, tableId, existingSessionId })
 *      ├─ reconnected=true  → skip form, go straight to menu
 *      ├─ reconnected=false → new session
 *      │    ├─ customerName stored? → skip form, go to menu
 *      │    └─ no stored info → show GuestInfoForm
 *      └─ 409 TABLE_OCCUPIED → show occupied screen (block entry)
 *
 * Admin clears table → Socket.io "table:cleared" → clearSession()
 * → next scan hits checkIn again → new session or form
 */

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ShoppingCart, Plus, Check,
  AlertTriangle, RefreshCw, WifiOff, ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { io as socketIO } from "socket.io-client";
import useCartStore from "@/store/cartStore";
import CartDrawer from "@/components/website/CartDrawer";
import GuestInfoForm from "@/components/website/GuestInfoForm";
import UpsellPopup from "@/components/website/UpsellPopup";
import { validateQr, checkInGuest, getPublicMenu } from "@/services/public.service";
import { upsellPublicService } from "@/services/upsell.service";

const FALLBACK = "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=70";
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1").replace("/api/v1", "");

const TAG_COLORS = {
  bestseller:"bg-amber-500/20 text-amber-300 border-amber-500/30",
  vegan:     "bg-green-500/20 text-green-300 border-green-500/30",
  hot:       "bg-red-500/20 text-orange-300 border-red-500/30",
  cold:      "bg-blue-500/20 text-blue-300 border-blue-500/30",
  spicy:     "bg-red-600/20 text-red-300 border-red-600/30",
  new:       "bg-purple-500/20 text-purple-300 border-purple-500/30",
  sweet:     "bg-pink-500/20 text-pink-300 border-pink-500/30",
};
const TAG_LABELS = {
  bestseller:"⭐ Best", vegan:"🌿 Vegan", hot:"🔥 Hot",
  cold:"🧊 Cold", spicy:"🌶", new:"✨ New", sweet:"🍬",
};

/* ── Skeleton card ── */
function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden animate-pulse"
      style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,146,42,0.08)" }}>
      <div className="aspect-[4/3] bg-white/5" />
      <div className="p-3 space-y-2">
        <div className="h-3.5 bg-white/8 rounded w-3/4" />
        <div className="h-2.5 bg-white/5 rounded w-full" />
        <div className="flex justify-between pt-1">
          <div className="h-4 bg-white/8 rounded w-12" />
          <div className="w-8 h-8 rounded-full bg-white/8" />
        </div>
      </div>
    </div>
  );
}

/* ── Table occupied block screen ── */
function OccupiedScreen({ tableNumber }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 text-center"
      style={{ background:"#0a0603" }}>
      <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
        className="max-w-sm">
        <div className="text-6xl mb-5">🚫</div>
        <h1 className="text-xl font-bold text-[#f5efe6] mb-3"
          style={{ fontFamily:"var(--font-playfair,serif)" }}>
          Table {tableNumber} is Occupied
        </h1>
        <p className="text-[#a89070] text-sm leading-relaxed mb-6">
          This table is currently being used by another guest.
          Please ask a staff member for assistance.
        </p>
        <div className="rounded-xl p-4 text-left"
          style={{ background:"rgba(212,98,42,0.08)", border:"1px solid rgba(212,98,42,0.2)" }}>
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={15} className="text-[#d4622a] flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#a89070] leading-relaxed">
              Once the current guest checks out, you can scan again to order.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Table cleared screen (shown when admin resets while customer is on menu) ── */
function TableClearedScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 text-center"
      style={{ background:"#0a0603" }}>
      <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
        className="max-w-sm">
        <div className="text-6xl mb-5">🔄</div>
        <h1 className="text-xl font-bold text-[#f5efe6] mb-3"
          style={{ fontFamily:"var(--font-playfair,serif)" }}>
          Session Ended
        </h1>
        <p className="text-[#a89070] text-sm leading-relaxed mb-6">
          The table has been reset by staff. Please scan the QR code again to start a new session.
        </p>
        <div className="rounded-xl p-4"
          style={{ background:"rgba(90,156,106,0.08)", border:"1px solid rgba(90,156,106,0.2)" }}>
          <p className="text-xs text-[#5a9c6a]">Scan the QR code on your table to continue.</p>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Menu item card ── */
function MenuCard({ item, onUpsell }) {
  const { addItem, items: cartItems } = useCartStore();
  const [added, setAdded] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const inCart = cartItems.find(c => c.id === item.id);

  const handleAdd = async () => {
    addItem({ id:item.id, name:item.name, price:Number(item.price), image:item.imageUrl||FALLBACK, note:"" });
    setAdded(true);
    toast.success(`${item.name} added`, { duration:1500 });
    setTimeout(() => setAdded(false), 1500);
    // Fetch upsell suggestion in background — fire and forget
    if (onUpsell) {
      const suggestion = await upsellPublicService.getSuggestion(item.id);
      if (suggestion?.suggestedItem) onUpsell(suggestion, item);
    }
  };

  const tags = Array.isArray(item.tags) ? item.tags.slice(0,1) : [];

  return (
    <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.35 }}
      className="relative flex flex-col overflow-hidden rounded-2xl"
      style={{ background:"linear-gradient(160deg,rgba(45,22,8,0.9),rgba(20,10,3,0.95))", border:"1px solid rgba(201,146,42,0.14)" }}>
      <div className="relative overflow-hidden" style={{ aspectRatio:"4/3" }}>
        <img src={imgErr || !item.imageUrl ? FALLBACK : item.imageUrl} alt={item.name}
          onError={() => setImgErr(true)} loading="lazy" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        {tags[0] && (
          <span className={`absolute top-2 left-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${TAG_COLORS[tags[0].toLowerCase()] || "bg-gray-800/80 text-gray-300 border-gray-700"}`}>
            {TAG_LABELS[tags[0].toLowerCase()] || tags[0]}
          </span>
        )}
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white/70 uppercase tracking-widest">Sold Out</span>
          </div>
        )}
        {inCart && (
          <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-black"
            style={{ background:"#3a6b46" }}>{inCart.quantity}</div>
        )}
      </div>
      <div className="flex flex-col flex-1 p-2.5 gap-1.5">
        <p className="font-bold text-[#f5efe6] text-sm leading-snug line-clamp-1"
          style={{ fontFamily:"var(--font-playfair,serif)" }}>{item.name}</p>
        {item.description && (
          <p className="text-[11px] text-[#7c4a1e] leading-snug line-clamp-2 flex-1">{item.description}</p>
        )}
        <div className="flex items-center justify-between mt-auto pt-1">
          <span className="font-bold text-[#f5efe6] text-base"
            style={{ fontFamily:"var(--font-playfair,serif)" }}>₹{Number(item.price).toFixed(0)}</span>
          <motion.button whileTap={{ scale:0.88 }}
            onClick={item.isAvailable ? handleAdd : undefined}
            disabled={!item.isAvailable}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white transition-all disabled:opacity-40"
            style={added
              ? { background:"linear-gradient(135deg,#3a6b46,#5a9c6a)" }
              : { background:"linear-gradient(135deg,#d4622a,#f08050)", boxShadow:"0 3px 12px rgba(212,98,42,0.4)" }}>
            {added ? <Check size={14} /> : <Plus size={14} />}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Main inner component ── */
function MenuPageInner() {
  const searchParams = useSearchParams();
  const qrParam    = searchParams.get("qr");
  const tableParam = searchParams.get("table");

  const {
    setTableContext, tableNumber, tableId, qrCodeId,
    sessionId, customerName, customerPhone, memberCount,
    activateSession, clearSession,
    items, toggleCart, isOpen,
    guestInfoDone,
  } = useCartStore();

  const totalItems = items.reduce((s,i) => s+i.quantity, 0);
  const totalPrice = items.reduce((s,i) => s+Number(i.price)*i.quantity, 0);

  /*
   * pageState drives what we render:
   *  "checking"  → spinner while we validate QR + attempt checkIn
   *  "form"      → show GuestInfoForm (new customer, no stored info)
   *  "menu"      → show menu
   *  "occupied"  → table taken by someone else
   *  "cleared"   → admin cleared session while we were on menu
   *  "error"     → invalid QR / network error
   */
  const [pageState,   setPageState]   = useState("checking");
  const [errorMsg,    setErrorMsg]    = useState("");
  const [tableInfo,   setTableInfo]   = useState(null); // { id, number, ... }
  const [menuData,    setMenuData]    = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError,   setMenuError]   = useState("");
  const [activeCat,   setActiveCat]   = useState("all");
  const [search,      setSearch]      = useState("");
  const [showSearch,  setShowSearch]  = useState(false);
  const socketRef = useRef(null);

  // ── Upsell popup state ──
  const [upsellSuggestion, setUpsellSuggestion] = useState(null); // { suggestedItem, message }
  const upsellTimerRef = useRef(null);

  const handleUpsell = (suggestion) => {
    // Clear any existing popup timer
    if (upsellTimerRef.current) clearTimeout(upsellTimerRef.current);
    setUpsellSuggestion(suggestion);
    // Auto-dismiss after 8 seconds
    upsellTimerRef.current = setTimeout(() => setUpsellSuggestion(null), 8000);
  };

  const handleUpsellAdd = () => {
    if (!upsellSuggestion?.suggestedItem) return;
    const s = upsellSuggestion.suggestedItem;
    const { addItem } = useCartStore.getState();
    addItem({ id: s.id, name: s.name, price: Number(s.price), image: s.imageUrl || "", note: "" });
    toast.success(`${s.name} added!`, { duration: 1500 });
    setUpsellSuggestion(null);
  };

  const handleUpsellDismiss = () => {
    if (upsellTimerRef.current) clearTimeout(upsellTimerRef.current);
    setUpsellSuggestion(null);
  };

  /* ── Fetch menu ── */
  const fetchMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError("");
    try {
      const data = await getPublicMenu();
      setMenuData(data || []);
    } catch {
      setMenuError("Could not load menu. Please retry.");
    } finally {
      setMenuLoading(false);
    }
  }, []);

  /* ── Core flow: validate QR → attempt checkIn ── */
  useEffect(() => {
    if (!qrParam || !tableParam) {
      setPageState("error");
      setErrorMsg("No QR code found. Please scan the QR code on your table.");
      return;
    }

    let cancelled = false;

    const run = async () => {
      setPageState("checking");
      try {
        // Step 1: validate QR
        const table = await validateQr(qrParam);
        if (cancelled) return;

        if (String(table.number) !== String(tableParam)) {
          setPageState("error");
          setErrorMsg("QR code belongs to a different table. Please rescan.");
          return;
        }

        setTableInfo(table);
        setTableContext({ tableNumber: table.number, tableId: table.id, qrCodeId: qrParam });

        // Step 2: attempt checkIn — pass stored sessionId for reconnect
        const checkin = await checkInGuest({
          qrCodeId: qrParam,
          tableId:  table.id,
          existingSessionId: sessionId || null,  // from localStorage
        });
        if (cancelled) return;

        // Step 3: activate session in store
        activateSession({
          sessionId:     checkin.sessionId,
          customerName:  customerName  || null,
          customerPhone: customerPhone || null,
          memberCount:   memberCount   || 1,
        });

        // Step 4: decide whether to show form or menu
        if (!checkin.reconnected && !customerName) {
          // New customer with no stored info → show form
          setPageState("form");
        } else {
          // Either reconnected (same session) or returning customer (has stored name)
          setPageState("menu");
          fetchMenu();
        }

      } catch (err) {
        if (cancelled) return;
        const code = err?.response?.data?.code;
        if (code === "TABLE_OCCUPIED" || err?.response?.status === 409) {
          setPageState("occupied");
        } else {
          setPageState("error");
          setErrorMsg(err?.response?.data?.message || "Something went wrong. Please rescan.");
        }
      }
    };

    run();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrParam, tableParam]);

  /* ── Socket.io: listen for "table:cleared" from admin ── */
  useEffect(() => {
    if (!tableParam || pageState !== "menu") return;

    const socket = socketIO(API_BASE, {
      transports: ["websocket", "polling"],
      reconnection: true,
    });

    socketRef.current = socket;

    // Join the table's room
    socket.on("connect", () => {
      socket.emit("join:table", { tableNumber: Number(tableParam) });
    });

    // Admin cleared this table → wipe session + show cleared screen
    socket.on("table:cleared", (data) => {
      if (String(data.tableNumber) === String(tableParam)) {
        clearSession();
        setPageState("cleared");
        toast.error("Table has been reset by staff. Please rescan QR.", { duration: 6000 });
      }
    });

    return () => { socket.disconnect(); };
  }, [pageState, tableParam, clearSession]);

  /* ── Guest form submitted → go to menu ── */
  const handleFormDone = () => {
    setPageState("menu");
    fetchMenu();
  };

  /* ── Category tabs ── */
  const categoryTabs = [
    { id:"all", label:"All", icon:"✨", count: menuData.reduce((s,c) => s+c.menuItems.length, 0) },
    ...menuData.map(c => ({ id:c.id, label:c.name, icon:getCatIcon(c.name), count:c.menuItems.length })),
  ];

  /* ── Filtered items ── */
  const filteredItems = (() => {
    let list = activeCat === "all"
      ? menuData.flatMap(c => c.menuItems)
      : menuData.find(c => c.id === activeCat)?.menuItems || [];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(i =>
        i.name.toLowerCase().includes(q) ||
        (i.description && i.description.toLowerCase().includes(q))
      );
    }
    return list;
  })();

  /* ── Render states ── */
  if (pageState === "checking") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background:"#0a0603" }}>
        <motion.div animate={{ scale:[1,1.12,1], opacity:[0.5,1,0.5] }}
          transition={{ repeat:Infinity, duration:1.8 }} className="text-5xl">🐱</motion.div>
        <p className="text-[#a89070] text-xs tracking-widest uppercase animate-pulse">Validating your table…</p>
      </div>
    );
  }

  if (pageState === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 text-center" style={{ background:"#0a0603" }}>
        <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} className="max-w-xs">
          <div className="text-6xl mb-5">😿</div>
          <h1 className="text-xl font-bold text-[#f5efe6] mb-3" style={{ fontFamily:"var(--font-playfair,serif)" }}>
            Invalid QR Code
          </h1>
          <p className="text-[#a89070] text-sm leading-relaxed mb-6">{errorMsg}</p>
          <div className="rounded-xl p-4 text-left"
            style={{ background:"rgba(212,98,42,0.08)", border:"1px solid rgba(212,98,42,0.2)" }}>
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={15} className="text-[#d4622a] flex-shrink-0 mt-0.5" />
              <p className="text-xs text-[#a89070] leading-relaxed">
                Each QR is tied to a specific table. Ask a staff member if the problem persists.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (pageState === "occupied") return <OccupiedScreen tableNumber={tableInfo?.number || tableParam} />;
  if (pageState === "cleared") return <TableClearedScreen />;

  if (pageState === "form") {
    return (
      <GuestInfoForm
        tableNumber={tableInfo?.number || tableNumber}
        tableId={tableInfo?.id || tableId}
        qrCodeId={qrParam}
        onDone={handleFormDone}
      />
    );
  }

  /* ── Menu ── */
  return (
    <div className="flex flex-col min-h-screen" style={{ background:"#0a0603" }}>
      <CartDrawer />

      {/* Upsell popup */}
      <UpsellPopup
        suggestion={upsellSuggestion}
        onAdd={handleUpsellAdd}
        onDismiss={handleUpsellDismiss}
      />

      {/* Top bar */}
      <div className="sticky top-0 z-40"
        style={{ background:"rgba(10,6,3,0.97)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(201,146,42,0.1)" }}>
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background:"#5a9c6a" }} />
              <span className="text-[10px] font-bold tracking-widest uppercase" style={{ color:"#5a9c6a" }}>
                Table {tableNumber}
                {customerName ? ` · ${customerName}` : ""}
              </span>
            </div>
            <h1 className="text-lg font-bold text-[#f5efe6] leading-tight"
              style={{ fontFamily:"var(--font-playfair,serif)" }}>Beanstalk 🐱</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowSearch(s => !s)}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
              style={{ background:showSearch?"rgba(212,98,42,0.2)":"rgba(255,255,255,0.05)", border:"1px solid rgba(201,146,42,0.15)", color:showSearch?"#f08050":"#a89070" }}>
              <Search size={16} />
            </button>
            <motion.button whileTap={{ scale:0.93 }} onClick={toggleCart}
              className="relative flex items-center gap-2 rounded-full px-4 py-2 font-bold text-sm"
              style={{ background:"linear-gradient(135deg,#d4622a,#f08050)", color:"white", boxShadow:"0 3px 16px rgba(212,98,42,0.45)" }}>
              <ShoppingCart size={16} />
              <span>{totalItems > 0 ? `₹${(totalPrice*1.05).toFixed(0)}` : "Cart"}</span>
              {totalItems > 0 && (
                <motion.span key={totalItems} initial={{ scale:0 }} animate={{ scale:1 }}
                  transition={{ type:"spring", stiffness:500, damping:20 }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white"
                  style={{ background:"#0a0603", border:"1.5px solid #f08050" }}>
                  {totalItems}
                </motion.span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Search */}
        <AnimatePresence>
          {showSearch && (
            <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }}
              exit={{ height:0, opacity:0 }} transition={{ duration:0.2 }}
              className="overflow-hidden px-4 pb-2">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color:"#7c4a1e" }} />
                <input type="text" placeholder="Search menu…" value={search}
                  onChange={e => setSearch(e.target.value)} autoFocus
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl text-[#f5efe6] placeholder:text-[#7c4a1e] text-sm focus:outline-none"
                  style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,146,42,0.2)" }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category tabs */}
        {!menuLoading && (
          <div className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar">
            {categoryTabs.map(cat => (
              <motion.button key={cat.id} whileTap={{ scale:0.93 }}
                onClick={() => setActiveCat(cat.id)}
                className="flex items-center gap-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0"
                style={{
                  padding:"6px 12px",
                  background: activeCat===cat.id ? "linear-gradient(135deg,#d4622a,#f08050)" : "rgba(255,255,255,0.05)",
                  color: activeCat===cat.id ? "white" : "#a89070",
                  border: activeCat===cat.id ? "none" : "1px solid rgba(201,146,42,0.15)",
                  boxShadow: activeCat===cat.id ? "0 2px 12px rgba(212,98,42,0.35)" : "none",
                }}>
                <span>{cat.icon}</span>{cat.label}
                <span className="text-[9px] font-bold opacity-70">({cat.count})</span>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 px-3 pt-4 pb-28">
        {menuError && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
            className="flex flex-col items-center justify-center py-20 text-center">
            <WifiOff size={40} className="mb-3 text-[#7c4a1e]" />
            <p className="text-[#a89070] font-semibold mb-4">{menuError}</p>
            <button onClick={fetchMenu}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold text-white"
              style={{ background:"linear-gradient(135deg,#d4622a,#f08050)" }}>
              <RefreshCw size={14} /> Retry
            </button>
          </motion.div>
        )}
        {menuLoading && !menuError && (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length:6 }).map((_,i) => <SkeletonCard key={i} />)}
          </div>
        )}
        {!menuLoading && !menuError && (
          <AnimatePresence mode="wait">
            {filteredItems.length === 0
              ? (
                <motion.div key="empty" initial={{ opacity:0 }} animate={{ opacity:1 }}
                  className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="text-5xl mb-3">🔍</div>
                  <p className="text-[#a89070] font-semibold">Nothing found</p>
                  <p className="text-[#7c4a1e] text-xs mt-1">Try another category or search term</p>
                </motion.div>
              ) : (
                <motion.div key={activeCat+search}
                  initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                  transition={{ duration:0.2 }}
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredItems.map(item => <MenuCard key={item.id} item={item} onUpsell={handleUpsell} />)}
                </motion.div>
              )
            }
          </AnimatePresence>
        )}
      </div>

      {/* Bottom cart bar */}
      <AnimatePresence>
        {totalItems > 0 && !isOpen && (
          <motion.div
            initial={{ y:100, opacity:0 }} animate={{ y:0, opacity:1 }} exit={{ y:100, opacity:0 }}
            transition={{ type:"spring", stiffness:320, damping:30 }}
            className="fixed bottom-0 left-0 right-0 z-40 px-4"
            style={{ paddingBottom:"max(16px, env(safe-area-inset-bottom))" }}>
            <button onClick={toggleCart}
              className="w-full flex items-center justify-between rounded-2xl px-5 py-4 font-bold text-white shadow-2xl"
              style={{ background:"linear-gradient(135deg,#d4622a,#f08050)", boxShadow:"0 -4px 30px rgba(212,98,42,0.5)" }}>
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-sm font-black">{totalItems}</div>
                <span className="text-sm">{totalItems} item{totalItems>1?"s":""} in cart</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black">₹{(totalPrice*1.05).toFixed(0)}</span>
                <ChevronRight size={18} />
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function getCatIcon(name="") {
  const n = name.toLowerCase();
  if (n.includes("coffee")||n.includes("espresso")) return "☕";
  if (n.includes("tea")||n.includes("matcha"))       return "🍵";
  if (n.includes("cold")||n.includes("juice")||n.includes("shake")) return "🧊";
  if (n.includes("food")||n.includes("bite")||n.includes("snack"))  return "🥐";
  if (n.includes("dessert")||n.includes("sweet")||n.includes("cake")) return "🧁";
  if (n.includes("cat"))   return "🐱";
  if (n.includes("salad")) return "🥗";
  return "🍽";
}

export default function MenuPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background:"#0a0603" }}>
        <motion.div animate={{ scale:[1,1.12,1], opacity:[0.5,1,0.5] }}
          transition={{ repeat:Infinity, duration:1.8 }} className="text-5xl">🐱</motion.div>
        <p className="text-[#a89070] text-xs tracking-widest uppercase animate-pulse">Loading…</p>
      </div>
    }>
      <MenuPageInner />
    </Suspense>
  );
}
