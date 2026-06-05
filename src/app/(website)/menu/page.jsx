"use client";

/**
 * /menu  — Customer-facing QR menu page
 *
 * URL:  /menu?table=7&qr=QR-TBL-7-1234567890
 *
 * Flow:
 *  1. Read ?table and ?qr from the URL search params
 *  2. Validate the QR with the backend  →  GET /tables/qr/:qrCodeId
 *     • If invalid / expired → show a hard error screen
 *     • If valid → store tableId (UUID) + tableNumber in Zustand
 *  3. Fetch the public menu             →  GET /menu/public
 *     • Response: [{ id, name, menuItems: [...] }]
 *  4. Render a beautiful, filterable menu grid
 *  5. CartDrawer calls POST /orders/public when "Place Order" is tapped
 */

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  Search, ShoppingCart, Star, Clock,
  Plus, Check, AlertTriangle, RefreshCw,
  Wifi, WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import useCartStore from "@/store/cartStore";
import CartDrawer   from "@/components/website/CartDrawer";
import { validateQr, getPublicMenu } from "@/services/public.service";

/* ─────────────────────────────────────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────────────────────────────────────── */

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=75";

const TAG_COLORS = {
  hot:        "bg-orange-900/30 text-orange-300 border-orange-700/40",
  cold:       "bg-blue-900/30  text-blue-300  border-blue-700/40",
  vegan:      "bg-green-900/30 text-green-300 border-green-700/40",
  bestseller: "bg-amber-900/30 text-amber-300 border-amber-700/40",
  sweet:      "bg-pink-900/30  text-pink-300  border-pink-700/40",
  spicy:      "bg-red-900/30   text-red-300   border-red-700/40",
  new:        "bg-purple-900/30 text-purple-300 border-purple-700/40",
};

const TAG_LABELS = {
  bestseller: "⭐ Best",
  vegan:      "🌿 Vegan",
  hot:        "🔥 Hot",
  cold:       "🧊 Cold",
  spicy:      "🌶 Spicy",
  new:        "✨ New",
  sweet:      "🍬 Sweet",
};

/* ─────────────────────────────────────────────────────────────────────────────
   SKELETON CARD
───────────────────────────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div
      className="rounded-3xl overflow-hidden animate-pulse"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,146,42,0.08)" }}
    >
      <div className="h-48 bg-white/5" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-white/8 rounded w-3/4" />
        <div className="h-3 bg-white/5 rounded w-full" />
        <div className="h-3 bg-white/5 rounded w-2/3" />
        <div className="flex justify-between items-center pt-2">
          <div className="h-5 bg-white/8 rounded w-16" />
          <div className="w-10 h-10 rounded-full bg-white/8" />
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   INVALID QR SCREEN
───────────────────────────────────────────────────────────────────────────── */
function InvalidQrScreen({ reason }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 text-center"
      style={{ background: "#0a0603" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-sm"
      >
        <div className="text-7xl mb-6">😿</div>
        <h1
          className="text-2xl font-bold text-[#f5efe6] mb-3"
          style={{ fontFamily: "var(--font-playfair, serif)" }}
        >
          Invalid QR Code
        </h1>
        <p className="text-[#a89070] text-sm leading-relaxed mb-8">
          {reason ||
            "This QR code is not valid or has expired. Please scan the QR code on your table again."}
        </p>
        <div
          className="rounded-2xl p-5 text-left"
          style={{
            background: "rgba(212,98,42,0.08)",
            border: "1px solid rgba(212,98,42,0.2)",
          }}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-[#d4622a] flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#a89070] leading-relaxed">
              Each QR code is uniquely tied to a table. Please ask a staff member
              for assistance if the issue persists.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MENU ITEM CARD
───────────────────────────────────────────────────────────────────────────── */
function MenuCard({ item }) {
  const { addItem, items: cartItems } = useCartStore();
  const [added, setAdded]             = useState(false);
  const [imgErr, setImgErr]           = useState(false);
  const ref                           = useRef(null);
  const inView                        = useInView(ref, { once: true, margin: "-30px" });

  const inCart = cartItems.find((c) => c.id === item.id);

  const handleAdd = () => {
    addItem({
      id:    item.id,
      name:  item.name,
      price: Number(item.price),
      image: item.imageUrl || FALLBACK_IMAGE,
      note:  "",
    });
    setAdded(true);
    toast.success(`${item.name} added 🛒`, { duration: 1800 });
    setTimeout(() => setAdded(false), 1800);
  };

  const tags = Array.isArray(item.tags) ? item.tags.slice(0, 2) : [];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -7 }}
      className="group overflow-hidden flex flex-col"
      style={{
        background: "linear-gradient(145deg, rgba(61,32,9,0.5), rgba(26,15,5,0.75))",
        border: "1px solid rgba(201,146,42,0.14)",
        borderRadius: "20px",
        transition: "box-shadow 0.3s ease",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.boxShadow = "0 20px 50px rgba(212,98,42,0.15)")
      }
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
    >
      {/* ── Image ── */}
      <div className="relative overflow-hidden" style={{ height: "190px" }}>
        <img
          src={imgErr || !item.imageUrl ? FALLBACK_IMAGE : item.imageUrl}
          alt={item.name}
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Tags */}
        {tags.length > 0 && (
          <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
            {tags.map((tag) => (
              <span
                key={tag}
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${
                  TAG_COLORS[tag.toLowerCase()] ||
                  "bg-gray-800 text-gray-300 border-gray-700"
                }`}
              >
                {TAG_LABELS[tag.toLowerCase()] || tag}
              </span>
            ))}
          </div>
        )}

        {/* Unavailable overlay */}
        {!item.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <span className="text-xs font-bold text-white/70 uppercase tracking-widest">
              Unavailable
            </span>
          </div>
        )}

        {/* In-cart qty badge */}
        {inCart && (
          <div
            className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-black"
            style={{ background: "#3a6b46" }}
          >
            {inCart.quantity}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3
            className="font-bold text-[#f5efe6] text-base leading-snug"
            style={{ fontFamily: "var(--font-playfair, serif)" }}
          >
            {item.name}
          </h3>
        </div>

        {item.description && (
          <p
            className="text-xs leading-relaxed mb-3 flex-1 line-clamp-2"
            style={{ color: "#7c4a1e" }}
          >
            {item.description}
          </p>
        )}

        <div className="flex items-center justify-between mt-auto">
          <p
            className="text-xl font-bold text-[#f5efe6]"
            style={{ fontFamily: "var(--font-playfair, serif)" }}
          >
            ₹{Number(item.price).toFixed(0)}
          </p>

          <motion.button
            whileHover={{ scale: item.isAvailable ? 1.1 : 1 }}
            whileTap={{ scale: item.isAvailable ? 0.9 : 1 }}
            onClick={item.isAvailable ? handleAdd : undefined}
            disabled={!item.isAvailable}
            className="w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
            style={
              added
                ? { background: "linear-gradient(135deg, #3a6b46, #5a9c6a)" }
                : {
                    background: "linear-gradient(135deg, #d4622a, #f08050)",
                    boxShadow: "0 4px 20px rgba(212,98,42,0.4)",
                  }
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={added ? "check" : "plus"}
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                transition={{ duration: 0.18 }}
                className="text-white"
              >
                {added ? <Check size={16} /> : <Plus size={16} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN PAGE  (inner component — uses useSearchParams)
───────────────────────────────────────────────────────────────────────────── */
function MenuPageInner() {
  const searchParams = useSearchParams();
  const qrParam      = searchParams.get("qr");
  const tableParam   = searchParams.get("table");

  const { setTableContext, tableNumber, items, toggleCart } = useCartStore();
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);

  /* ── state ── */
  const [qrState,    setQrState]    = useState("loading"); // loading | valid | invalid
  const [qrError,    setQrError]    = useState("");
  const [menuData,   setMenuData]   = useState([]);        // raw backend categories
  const [menuLoading,setMenuLoading]= useState(true);
  const [menuError,  setMenuError]  = useState("");
  const [activeCat,  setActiveCat]  = useState("all");
  const [search,     setSearch]     = useState("");

  /* ── Step 1: Validate QR ──────────────────────────────────────────────── */
  useEffect(() => {
    if (!qrParam || !tableParam) {
      setQrState("invalid");
      setQrError(
        "No QR code found in the URL. Please scan the QR code on your table."
      );
      return;
    }

    let cancelled = false;
    setQrState("loading");

    validateQr(qrParam)
      .then((table) => {
        if (cancelled) return;

        // Extra check: table number in URL must match backend record
        if (String(table.number) !== String(tableParam)) {
          setQrState("invalid");
          setQrError(
            "This QR code belongs to a different table. Please scan the correct QR."
          );
          return;
        }

        // Persist table context in Zustand (survives page refresh via localStorage)
        setTableContext({
          tableNumber: table.number,
          tableId:     table.id,
          qrCodeId:    qrParam,
        });
        setQrState("valid");
      })
      .catch((err) => {
        if (cancelled) return;
        setQrState("invalid");
        setQrError(
          err?.response?.data?.message ||
            "QR code is invalid or this table no longer exists."
        );
      });

    return () => { cancelled = true; };
  }, [qrParam, tableParam, setTableContext]);

  /* ── Step 2: Fetch menu (only after QR is valid) ──────────────────────── */
  const fetchMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError("");
    try {
      const data = await getPublicMenu();
      setMenuData(data || []);
    } catch {
      setMenuError("Could not load menu. Please check your connection.");
    } finally {
      setMenuLoading(false);
    }
  }, []);

  useEffect(() => {
    if (qrState === "valid") fetchMenu();
  }, [qrState, fetchMenu]);

  /* ── Derived: category tabs from backend data ─────────────────────────── */
  const categoryTabs = [
    { id: "all", label: "All", icon: "✨", count: menuData.reduce((s, c) => s + c.menuItems.length, 0) },
    ...menuData.map((c) => ({
      id:    c.id,
      label: c.name,
      icon:  getCatIcon(c.name),
      count: c.menuItems.length,
    })),
  ];

  /* ── Derived: filtered items ─────────────────────────────────────────── */
  const filteredItems = (() => {
    let items =
      activeCat === "all"
        ? menuData.flatMap((c) => c.menuItems)
        : menuData.find((c) => c.id === activeCat)?.menuItems || [];

    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.description && i.description.toLowerCase().includes(q))
      );
    }
    return items;
  })();

  /* ── Loading screen (QR validation) ─────────────────────────────────── */
  if (qrState === "loading") {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-5"
        style={{ background: "#0a0603" }}
      >
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.8 }}
          className="text-6xl"
        >
          🐱
        </motion.div>
        <p className="text-[#a89070] text-sm tracking-widest uppercase animate-pulse">
          Validating your table…
        </p>
      </div>
    );
  }

  /* ── Invalid QR screen ───────────────────────────────────────────────── */
  if (qrState === "invalid") {
    return <InvalidQrScreen reason={qrError} />;
  }

  /* ── Valid — render menu ─────────────────────────────────────────────── */
  return (
    <div style={{ background: "#0a0603", minHeight: "100vh" }}>
      <CartDrawer />

      {/* ── Page Header ── */}
      <div className="relative pt-20 pb-12 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(135deg, #1a0f05 0%, #0e0805 100%)" }}
          />
          <div
            className="absolute top-0 right-0 w-[500px] h-[400px] blur-[160px] opacity-15 rounded-full"
            style={{ background: "radial-gradient(ellipse, #d4622a, transparent)" }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="flex items-center justify-between flex-wrap gap-6"
          >
            <div>
              {/* Table badge */}
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ background: "#5a9c6a" }}
                />
                <span
                  className="text-xs font-bold tracking-[0.2em] uppercase"
                  style={{ color: "#5a9c6a" }}
                >
                  Table {tableNumber} · Beanstalk Cat Café
                </span>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#f5efe6] leading-tight"
                style={{ fontFamily: "var(--font-playfair, serif)" }}
              >
                What would you
                <br />
                <span
                  style={{
                    background:
                      "linear-gradient(135deg, #e8b86d 0%, #f08050 50%, #c9922a 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  like today?
                </span>
              </h1>
            </div>

            {/* Cart button */}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleCart}
              className="relative flex items-center gap-3 rounded-full px-6 py-3.5 font-bold text-[#0e0805]"
              style={{
                background: "linear-gradient(135deg, #e8b86d, #c9922a)",
                boxShadow: "0 4px 30px rgba(201,146,42,0.4)",
              }}
            >
              <ShoppingCart size={19} />
              <span>Cart</span>
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 22 }}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-white"
                  style={{ background: "#d4622a" }}
                >
                  {totalItems}
                </motion.span>
              )}
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* ── Sticky Filter Bar ── */}
      <div
        className="sticky top-16 z-30 border-b border-[#c9922a]/10"
        style={{ background: "rgba(10,6,3,0.97)", backdropFilter: "blur(24px)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Search */}
          <div className="relative mb-4">
            <Search
              size={15}
              className="absolute left-4 top-1/2 -translate-y-1/2"
              style={{ color: "#7c4a1e" }}
            />
            <input
              type="text"
              placeholder="Search menu…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl text-[#f5efe6] placeholder:text-[#7c4a1e] text-sm focus:outline-none transition-all"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(201,146,42,0.15)",
              }}
              onFocus={(e) =>
                (e.target.style.borderColor = "rgba(212,98,42,0.5)")
              }
              onBlur={(e) =>
                (e.target.style.borderColor = "rgba(201,146,42,0.15)")
              }
            />
          </div>

          {/* Category tabs */}
          {!menuLoading && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {categoryTabs.map((cat) => (
                <motion.button
                  key={cat.id}
                  onClick={() => setActiveCat(cat.id)}
                  whileTap={{ scale: 0.93 }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition-all"
                  style={
                    activeCat === cat.id
                      ? {
                          background: "rgba(201,146,42,0.15)",
                          border: "1px solid rgba(201,146,42,0.4)",
                          color: "#f5efe6",
                        }
                      : {
                          background: "transparent",
                          border: "1px solid rgba(201,146,42,0.15)",
                          color: "#a89070",
                        }
                  }
                >
                  <span>{cat.icon}</span>
                  {cat.label}
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{
                      background:
                        activeCat === cat.id
                          ? "rgba(201,146,42,0.3)"
                          : "rgba(255,255,255,0.06)",
                      color:
                        activeCat === cat.id ? "#e8b86d" : "#7c4a1e",
                    }}
                  >
                    {cat.count}
                  </span>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Menu Content ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Error state */}
        {menuError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <WifiOff size={48} className="mx-auto mb-4 text-[#7c4a1e]" />
            <p className="text-[#a89070] font-semibold text-lg mb-2">{menuError}</p>
            <button
              onClick={fetchMenu}
              className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white transition-all"
              style={{
                background: "linear-gradient(135deg, #d4622a, #f08050)",
                boxShadow: "0 4px 20px rgba(212,98,42,0.4)",
              }}
            >
              <RefreshCw size={15} /> Retry
            </button>
          </motion.div>
        )}

        {/* Skeleton loading */}
        {menuLoading && !menuError && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Menu grid */}
        {!menuLoading && !menuError && (
          <AnimatePresence mode="wait">
            {filteredItems.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-24"
              >
                <div className="text-6xl mb-4">🔍</div>
                <p className="text-[#a89070] font-semibold text-xl">
                  Nothing found
                </p>
                <p className="text-[#7c4a1e] text-sm mt-1">
                  Try a different search or category
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={activeCat + search}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {filteredItems.map((item) => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* ── Mobile Cart FAB ── */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.button
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={toggleCart}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 rounded-full px-8 py-4 font-bold shadow-2xl flex items-center gap-3 sm:hidden text-[#0e0805]"
            style={{
              background: "linear-gradient(135deg, #e8b86d, #c9922a)",
              boxShadow: "0 8px 40px rgba(201,146,42,0.5)",
            }}
          >
            <ShoppingCart size={18} />
            <span>
              {totalItems} item{totalItems > 1 ? "s" : ""}
            </span>
            <span
              className="rounded-full px-3 py-0.5 text-xs font-black text-white"
              style={{ background: "#d4622a" }}
            >
              View Cart
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   HELPER — pick an emoji for a category name
───────────────────────────────────────────────────────────────────────────── */
function getCatIcon(name = "") {
  const n = name.toLowerCase();
  if (n.includes("coffee") || n.includes("espresso")) return "☕";
  if (n.includes("tea")    || n.includes("matcha"))   return "🍵";
  if (n.includes("cold")   || n.includes("juice") || n.includes("shake")) return "🧊";
  if (n.includes("food")   || n.includes("bite")  || n.includes("snack")) return "🥐";
  if (n.includes("dessert")|| n.includes("sweet") || n.includes("cake"))  return "🧁";
  if (n.includes("cat"))  return "🐱";
  if (n.includes("salad")) return "🥗";
  if (n.includes("pizza")) return "🍕";
  return "🍽";
}

/* ─────────────────────────────────────────────────────────────────────────────
   EXPORTED PAGE — wraps inner component in Suspense so useSearchParams works
   correctly during Next.js static generation.
───────────────────────────────────────────────────────────────────────────── */
export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex flex-col items-center justify-center gap-5"
          style={{ background: "#0a0603" }}
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
            className="text-6xl"
          >
            🐱
          </motion.div>
          <p className="text-[#a89070] text-sm tracking-widest uppercase animate-pulse">
            Loading menu…
          </p>
        </div>
      }
    >
      <MenuPageInner />
    </Suspense>
  );
}
