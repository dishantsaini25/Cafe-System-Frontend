"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { Search, ShoppingCart, Star, Clock, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import useCartStore from "@/store/cartStore";
import CartDrawer from "@/components/website/CartDrawer";

const CATEGORIES = [
  { id: "all", label: "All", icon: "✨" },
  { id: "coffee", label: "Coffee", icon: "☕" },
  { id: "tea", label: "Tea & Matcha", icon: "🍵" },
  { id: "cold", label: "Cold Drinks", icon: "🧊" },
  { id: "food", label: "Food", icon: "🥐" },
  { id: "desserts", label: "Desserts", icon: "🧁" },
];

const MENU_ITEMS = [
  { id: 1, category: "coffee", name: "Signature Espresso", desc: "Rich, bold single-origin espresso with velvety crema.", price: 180, image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&q=80", tags: ["hot", "bestseller"], rating: 4.9, time: "3 min" },
  { id: 2, category: "coffee", name: "Caramel Latte", desc: "Smooth espresso with steamed milk and house caramel drizzle.", price: 220, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80", tags: ["hot", "sweet"], rating: 4.8, time: "4 min" },
  { id: 3, category: "coffee", name: "Oat Milk Flat White", desc: "Micro-foam oat milk poured over a double ristretto.", price: 240, image: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=400&q=80", tags: ["hot", "vegan"], rating: 4.7, time: "4 min" },
  { id: 4, category: "coffee", name: "Dalgona Cold Brew", desc: "Whipped coffee cloud floating on cold brew over ice.", price: 260, image: "https://images.unsplash.com/photo-1577368211130-4bbd0181ddf0?w=400&q=80", tags: ["cold", "trending"], rating: 5.0, time: "5 min" },
  { id: 5, category: "tea", name: "Ceremonial Matcha", desc: "Grade-A Japanese matcha whisked to silky perfection.", price: 200, image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&q=80", tags: ["hot", "vegan"], rating: 4.9, time: "4 min" },
  { id: 6, category: "tea", name: "Lavender Earl Grey", desc: "Bergamot-forward Earl Grey with house lavender syrup.", price: 180, image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80", tags: ["hot", "floral"], rating: 4.7, time: "4 min" },
  { id: 7, category: "tea", name: "Iced Matcha Latte", desc: "Oat milk, ceremonial matcha, and a touch of vanilla.", price: 230, image: "https://images.unsplash.com/photo-1568649929103-28ffb2e8c1b7?w=400&q=80", tags: ["cold", "vegan"], rating: 4.8, time: "3 min" },
  { id: 8, category: "cold", name: "Strawberry Cold Brew", desc: "House cold brew with fresh strawberry purée and mint.", price: 250, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400&q=80", tags: ["cold", "fruity"], rating: 4.9, time: "3 min" },
  { id: 9, category: "cold", name: "Sparkling Yuzu Lemonade", desc: "Tart yuzu, fresh lemon, sparkling water, and honey.", price: 210, image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&q=80", tags: ["cold", "refreshing"], rating: 4.7, time: "3 min" },
  { id: 10, category: "food", name: "Avocado Sourdough Toast", desc: "Thick sourdough, smashed avo, cherry tomatoes, microgreens.", price: 280, image: "https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=400&q=80", tags: ["vegan", "bestseller"], rating: 4.9, time: "8 min" },
  { id: 11, category: "food", name: "Croissant Sandwich", desc: "Butter croissant, brie, turkey, arugula, and honey mustard.", price: 320, image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&q=80", tags: ["hot"], rating: 4.8, time: "10 min" },
  { id: 12, category: "food", name: "Cat Paw Waffle", desc: "Fluffy waffles shaped like cat paws with maple syrup.", price: 290, image: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=400&q=80", tags: ["sweet", "trending"], rating: 5.0, time: "12 min" },
  { id: 13, category: "desserts", name: "Matcha Tiramisu", desc: "Classic tiramisu with ceremonial matcha and mascarpone.", price: 260, image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&q=80", tags: ["sweet", "bestseller"], rating: 4.9, time: "2 min" },
  { id: 14, category: "desserts", name: "Cat Ear Cookies", desc: "Butter cookies shaped like cat ears, dusted with matcha.", price: 180, image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80", tags: ["sweet", "cute"], rating: 4.8, time: "2 min" },
  { id: 15, category: "desserts", name: "Basque Cheesecake", desc: "Burnt Basque cheesecake, perfectly caramelised, gloriously creamy.", price: 240, image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80", tags: ["sweet"], rating: 4.9, time: "2 min" },
];

const TAG_STYLES = {
  hot: "bg-orange-900/30 text-orange-300 border-orange-700/40",
  cold: "bg-blue-900/30 text-blue-300 border-blue-700/40",
  vegan: "bg-green-900/30 text-green-300 border-green-700/40",
  bestseller: "bg-amber-900/30 text-amber-300 border-amber-700/40",
  sweet: "bg-pink-900/30 text-pink-300 border-pink-700/40",
  trending: "bg-purple-900/30 text-purple-300 border-purple-700/40",
  fruity: "bg-red-900/30 text-red-300 border-red-700/40",
  floral: "bg-fuchsia-900/30 text-fuchsia-300 border-fuchsia-700/40",
  refreshing: "bg-cyan-900/30 text-cyan-300 border-cyan-700/40",
  cute: "bg-rose-900/30 text-rose-300 border-rose-700/40",
};

function MenuCard({ item }) {
  const { addItem, items } = useCartStore();
  const [added, setAdded] = useState(false);
  const inCart = items.find((i) => i.id === item.id);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-30px" });

  const handleAdd = () => {
    addItem(item);
    setAdded(true);
    toast.success(`${item.name} added 🛒`, { duration: 1800 });
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -8 }}
      className="ws-menu-card ws-card-elevated overflow-hidden flex flex-col group"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img src={item.image} alt={item.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Tags */}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          {item.tags.slice(0, 2).map((tag) => (
            <span key={tag}
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${TAG_STYLES[tag] || "bg-gray-800 text-gray-300 border-gray-700"}`}>
              {tag === "bestseller" ? "⭐ Best" : tag === "trending" ? "🔥 Trending" : tag === "vegan" ? "🌿 Vegan" : tag}
            </span>
          ))}
        </div>

        {inCart && (
          <div className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-black"
            style={{ background: "#3a6b46" }}>
            {inCart.quantity}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="ws-heading text-base text-[#f5efe6] leading-snug">{item.name}</h3>
          <div className="flex items-center gap-0.5 flex-shrink-0 mt-0.5">
            <Star size={11} className="fill-current" style={{ color: "#c9922a" }} />
            <span className="text-xs font-semibold text-[#a89070]">{item.rating}</span>
          </div>
        </div>
        <p className="text-[#7c4a1e] text-xs leading-relaxed mb-3 flex-1">{item.desc}</p>
        <div className="flex items-center gap-1.5 mb-4">
          <Clock size={11} style={{ color: "#7c4a1e" }} />
          <span className="text-xs text-[#7c4a1e]">{item.time}</span>
        </div>

        <div className="flex items-center justify-between">
          <p className="ws-heading text-xl text-[#f5efe6]">₹{item.price}</p>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleAdd}
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
              added ? "text-white" : "text-white"
            }`}
            style={added
              ? { background: "linear-gradient(135deg, #3a6b46, #5a9c6a)" }
              : { background: "linear-gradient(135deg, #d4622a, #f08050)", boxShadow: "0 4px 20px rgba(212,98,42,0.4)" }
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={added ? "check" : "plus"}
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                transition={{ duration: 0.18 }}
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

export default function MenuPage() {
  const { id } = useParams();
  const { setTableNumber, items, toggleCart } = useCartStore();
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => { if (id) setTableNumber(id); }, [id, setTableNumber]);

  const filtered = MENU_ITEMS.filter((item) => {
    const matchCat = activeCategory === "all" || item.category === activeCategory;
    const matchSearch = search.trim() === "" ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.desc.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div style={{ background: "#0a0603", minHeight: "100vh" }}>
      <CartDrawer />

      {/* Page header */}
      <div className="relative pt-20 pb-12 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #1a0f05 0%, #0e0805 100%)" }} />
          <div className="absolute top-0 right-0 w-[600px] h-[400px] blur-[160px] opacity-20 rounded-full"
            style={{ background: "radial-gradient(ellipse, #d4622a, transparent)" }} />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="flex items-center justify-between flex-wrap gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#5a9c6a" }} />
                <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: "#5a9c6a" }}>
                  Table {id} · Beanstalk Cat Café
                </span>
              </div>
              <h1 className="ws-heading text-5xl sm:text-6xl text-[#f5efe6]">
                What would you
                <br />
                <span className="ws-gradient-text">like today?</span>
              </h1>
            </div>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleCart}
              className="relative flex items-center gap-3 rounded-full px-6 py-3.5 font-bold text-[#0e0805]"
              style={{ background: "linear-gradient(135deg, #e8b86d, #c9922a)", boxShadow: "0 4px 30px rgba(201,146,42,0.4)" }}
            >
              <ShoppingCart size={19} />
              <span>Cart</span>
              {totalItems > 0 && (
                <motion.span key={totalItems} initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 22 }}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-white"
                  style={{ background: "#d4622a" }}>
                  {totalItems}
                </motion.span>
              )}
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* Sticky filters */}
      <div className="sticky top-16 z-30 border-b border-[#c9922a]/10"
        style={{ background: "rgba(10,6,3,0.97)", backdropFilter: "blur(24px)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="relative mb-4">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#7c4a1e" }} />
            <input type="text" placeholder="Search menu..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl text-[#f5efe6] placeholder:text-[#7c4a1e] text-sm focus:outline-none transition-all"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,146,42,0.15)" }}
              onFocus={(e) => e.target.style.borderColor = "rgba(212,98,42,0.5)"}
              onBlur={(e) => e.target.style.borderColor = "rgba(201,146,42,0.15)"}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <motion.button key={cat.id} onClick={() => setActiveCategory(cat.id)} whileTap={{ scale: 0.93 }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition-all ${
                  activeCategory === cat.id
                    ? "text-[#f5efe6] border-[#c9922a]/50"
                    : "text-[#a89070] border-[#c9922a]/15 hover:border-[#c9922a]/35 hover:text-[#f5efe6]"
                }`}
                style={activeCategory === cat.id ? { background: "rgba(201,146,42,0.15)" } : {}}>
                {cat.icon} {cat.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-[#a89070] font-semibold text-xl">Nothing found</p>
              <p className="text-[#7c4a1e] text-sm mt-1">Try a different search or category</p>
            </motion.div>
          ) : (
            <motion.div key={activeCategory + search}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((item) => <MenuCard key={item.id} item={item} />)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile FAB */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.button
            initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={toggleCart}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 rounded-full px-8 py-4 font-bold shadow-2xl flex items-center gap-3 sm:hidden text-[#0e0805]"
            style={{ background: "linear-gradient(135deg, #e8b86d, #c9922a)", boxShadow: "0 8px 40px rgba(201,146,42,0.5)" }}
          >
            <ShoppingCart size={18} />
            <span>{totalItems} item{totalItems > 1 ? "s" : ""}</span>
            <span className="rounded-full px-3 py-0.5 text-xs font-black text-white" style={{ background: "#d4622a" }}>
              View Cart
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
