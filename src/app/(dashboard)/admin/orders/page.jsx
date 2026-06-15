"use client";

import { useState, useEffect, useCallback } from "react";
import Drawer        from "@/components/ui/Drawer";
import Pagination    from "@/components/ui/Pagination";
import DataTable     from "@/components/ui/DataTable";
import Tabs          from "@/components/ui/Tabs";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ordersService }  from "@/services/orders.service";
import { billingService } from "@/services/billing.service";
import { tablesService }  from "@/services/tables.service";
import { menuService }    from "@/services/menu.service";
import { toast } from "react-toastify";
import {
  Eye, Check, Play, CheckCircle, ShoppingBag, XCircle,
  Loader2, Plus, Minus, Trash2, ShoppingCart, Search,
  CreditCard, Banknote, Smartphone, Wallet, Receipt,
  Phone, History, X, PackagePlus, User,
} from "lucide-react";

const STATUS_BADGE = {
  PENDING:    "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-200/50",
  CONFIRMED:  "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-200/50",
  IN_KITCHEN: "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400 border border-purple-200/50",
  READY:      "bg-yellow-50 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400 border border-yellow-200/50",
  SERVED:     "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400 border border-green-200/50",
  CLOSED:     "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  CANCELLED:  "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
};

const PAYMENT_MODES = [
  { value: "CASH",   label: "Cash",    Icon: Banknote },
  { value: "CARD",   label: "Card",    Icon: CreditCard },
  { value: "UPI",    label: "UPI",     Icon: Smartphone },
  { value: "WALLET", label: "Wallet",  Icon: Wallet },
];

export default function OrdersPage() {
  // ── Orders ───────────────────────────────────────────────────────────────
  const [orders, setOrders]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [livePage, setLivePage]           = useState(1);
  const [historyPage, setHistoryPage]     = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailOpen, setDetailOpen]       = useState(false);
  const [updating, setUpdating]           = useState(null);
  const [confirm, setConfirm]             = useState({ open: false, orderId: null });
  const pageSize = 8;

  // ── Payment / Billing ────────────────────────────────────────────────────
  const [billDrawerOpen, setBillDrawerOpen] = useState(false);
  const [billOrder, setBillOrder]           = useState(null);
  const [paymentMode, setPaymentMode]       = useState("CASH");
  const [discount, setDiscount]             = useState("");
  const [generatingBill, setGeneratingBill] = useState(false);

  // ── Add-on items (cigarettes, water, etc. — not in menu) ─────────────────
  const [addOnItems, setAddOnItems] = useState([]);  // [{ name, price, quantity }]

  // ── Customer history (by phone) ───────────────────────────────────────────
  const [historyDrawerOpen,  setHistoryDrawerOpen]  = useState(false);
  const [historyPhone,       setHistoryPhone]        = useState("");
  const [historySearchInput, setHistorySearchInput]  = useState("");
  const [historyOrders,      setHistoryOrders]       = useState([]);
  const [historyLoading,     setHistoryLoading]      = useState(false);

  // ── New Order ────────────────────────────────────────────────────────────
  const [newOrderOpen, setNewOrderOpen]       = useState(false);
  const [tables, setTables]                   = useState([]);
  const [menuItems, setMenuItems]             = useState([]);
  const [categories, setCategories]           = useState([]);
  const [selectedTable, setSelectedTable]     = useState("");
  const [customerName, setCustomerName]       = useState("");
  const [orderNotes, setOrderNotes]           = useState("");
  const [cart, setCart]                       = useState([]);
  const [menuSearch, setMenuSearch]           = useState("");
  const [activeCategory, setActiveCategory]   = useState("all");
  const [creatingOrder, setCreatingOrder]     = useState(false);

  // ── Fetch orders ─────────────────────────────────────────────────────────
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const [liveRes, histRes] = await Promise.all([
        ordersService.getAll({ status: "PENDING,CONFIRMED,IN_KITCHEN,READY,SERVED", limit: 100 }),
        ordersService.getAll({ status: "CLOSED,CANCELLED", limit: 100 }),
      ]);
      setOrders([...(liveRes.data || []), ...(histRes.data || [])]);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // ── Open new-order drawer ─────────────────────────────────────────────────
  const openNewOrder = async () => {
    setCart([]);
    setSelectedTable("");
    setCustomerName("");
    setOrderNotes("");
    setMenuSearch("");
    setActiveCategory("all");
    setNewOrderOpen(true);
    try {
      const [t, cats, items] = await Promise.all([
        tablesService.getAll(),
        menuService.getCategories(),
        menuService.getItems({ limit: 100, available: "true" }),
      ]);
      setTables(t.filter((tb) => tb.isActive));
      setCategories(cats);
      setMenuItems(items.data || []);
    } catch { toast.error("Failed to load menu"); }
  };

  // ── Cart helpers ──────────────────────────────────────────────────────────
  const addToCart = (item) =>
    setCart((prev) => {
      const ex = prev.find((c) => c.menuItemId === item.id);
      return ex
        ? prev.map((c) => c.menuItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c)
        : [...prev, { menuItemId: item.id, name: item.name, price: parseFloat(item.price), quantity: 1, notes: "" }];
    });

  const updateQty = (id, d) =>
    setCart((prev) => prev.map((c) => c.menuItemId === id ? { ...c, quantity: Math.max(0, c.quantity + d) } : c).filter((c) => c.quantity > 0));

  const removeFromCart = (id) => setCart((prev) => prev.filter((c) => c.menuItemId !== id));
  const updateItemNotes = (id, notes) => setCart((prev) => prev.map((c) => c.menuItemId === id ? { ...c, notes } : c));

  const cartTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);

  const filteredItems = menuItems.filter((item) => {
    const ms = !menuSearch || item.name.toLowerCase().includes(menuSearch.toLowerCase());
    const mc = activeCategory === "all" || item.category?.id === activeCategory || item.categoryId === activeCategory;
    return ms && mc;
  });

  // ── Create order ──────────────────────────────────────────────────────────
  const handleCreateOrder = async () => {
    if (!selectedTable) { toast.warning("Please select a table"); return; }
    if (cart.length === 0) { toast.warning("Add at least one item"); return; }
    setCreatingOrder(true);
    try {
      const created = await ordersService.create({
        tableId:      selectedTable,
        customerName: customerName.trim() || null,
        notes:        orderNotes.trim()   || null,
        items: cart.map((c) => ({ menuItemId: c.menuItemId, quantity: c.quantity, notes: c.notes?.trim() || null })),
      });
      toast.success(`Order ${created.orderNumber} created for Table ${created.table?.number} ✓`);
      setNewOrderOpen(false);
      await fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create order");
    } finally {
      setCreatingOrder(false);
    }
  };

  // ── Open payment drawer ────────────────────────────────────────────────────
  const openPaymentDrawer = (order) => {
    setBillOrder(order);
    setPaymentMode("CASH");
    setDiscount("");
    setAddOnItems([]);
    setBillDrawerOpen(true);
  };

  // ── Add-on item helpers ────────────────────────────────────────────────────
  const addOnTotal = addOnItems.reduce((s, i) => s + (parseFloat(i.price)||0) * (parseInt(i.quantity)||1), 0);

  const addBlankAddOn = () =>
    setAddOnItems(prev => [...prev, { name: "", price: "", quantity: 1 }]);

  const updateAddOn = (idx, field, val) =>
    setAddOnItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: val } : item));

  const removeAddOn = (idx) =>
    setAddOnItems(prev => prev.filter((_, i) => i !== idx));

  // ── Customer history helpers ───────────────────────────────────────────────
  const lookupHistory = async (phone) => {
    const p = phone.replace(/\D/g, "").slice(-10);
    if (p.length < 10) { toast.warning("Enter a valid 10-digit number"); return; }
    setHistoryLoading(true);
    setHistoryOrders([]);
    setHistoryPhone(p);
    try {
      const data = await ordersService.getByPhone(p);
      setHistoryOrders(data || []);
      if (!data?.length) toast.info("No order history found for this number");
    } catch { toast.error("Could not fetch history"); }
    finally { setHistoryLoading(false); }
  };
  // ── Compute bill preview ──────────────────────────────────────────────────
  const billSubtotal  = (billOrder ? parseFloat(billOrder.subtotal || 0) : 0) + addOnTotal;
  const discountAmt   = discount ? (billSubtotal * parseFloat(discount)) / 100 : 0;
  const discountedSub = billSubtotal - discountAmt;
  const taxRate       = 0.05; // 5% GST — mirrors backend default
  const taxAmt        = parseFloat((discountedSub * taxRate).toFixed(2));
  const billTotal     = parseFloat((discountedSub + taxAmt).toFixed(2));

  // ── Generate bill ─────────────────────────────────────────────────────────
  const handleGenerateBill = async () => {
    if (!billOrder) return;
    // Validate add-on items
    const validAddOns = addOnItems.filter(i => i.name?.trim() && parseFloat(i.price) > 0);
    const invalidAddOn = addOnItems.find(i => i.name?.trim() && !(parseFloat(i.price) > 0));
    if (invalidAddOn) { toast.warning("Add-on items must have a name and a valid price."); return; }

    setGeneratingBill(true);
    try {
      const bill = await billingService.create({
        orderId:     billOrder.id,
        paymentMode: paymentMode,
        discount:    parseFloat(discount) || 0,
        addOnItems:  validAddOns.map(i => ({
          name:     i.name.trim(),
          price:    parseFloat(i.price),
          quantity: parseInt(i.quantity) || 1,
        })),
      });
      toast.success(`✅ Bill ${bill.billNumber} created! Invoice is being generated...`);
      setBillDrawerOpen(false);
      setDetailOpen(false);
      await fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Bill generation failed");
    } finally {
      setGeneratingBill(false);
    }
  };

  // ── Status update ─────────────────────────────────────────────────────────
  const handleStatusUpdate = async (id, newStatus) => {
    setUpdating(id);
    try {
      const updated = await ordersService.updateStatus(id, newStatus);
      setOrders((prev) => prev.map((o) => o.id === id ? { ...o, ...updated } : o));
      if (selectedOrder?.id === id) setSelectedOrder((p) => ({ ...p, ...updated }));
      toast.success(`Order → ${newStatus.replace("_", " ")}`);
      // When SERVED — auto-open payment drawer
      if (newStatus === "SERVED") {
        setDetailOpen(false);
        openPaymentDrawer({ ...selectedOrder, ...updated, status: "SERVED" });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Status update failed");
    } finally {
      setUpdating(null);
    }
  };

  const handleCancelConfirm = async () => {
    const id = confirm.orderId;
    setConfirm({ open: false, orderId: null });
    setUpdating(id);
    try {
      await ordersService.cancel(id);
      setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status: "CANCELLED" } : o));
      if (selectedOrder?.id === id) { setSelectedOrder(null); setDetailOpen(false); }
      toast.success("Order cancelled");
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancel failed");
    } finally {
      setUpdating(null);
    }
  };

  // ── Table config ──────────────────────────────────────────────────────────
  const liveOrders      = orders.filter((o) => !["CLOSED","CANCELLED"].includes(o.status));
  const completedOrders = orders.filter((o) => ["CLOSED","CANCELLED"].includes(o.status));
  const paginatedLive   = liveOrders.slice((livePage-1)*pageSize, livePage*pageSize);
  const paginatedHist   = completedOrders.slice((historyPage-1)*pageSize, historyPage*pageSize);

  const spin = (id) => updating === id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null;

  const liveActions = (order) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); setDetailOpen(true); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Eye className="w-3.5 h-3.5 text-blue-600" /></button>
      {order.status === "PENDING"    && <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id,"CONFIRMED"); }} disabled={!!updating} className="p-1 hover:bg-green-50 rounded-sm text-green-600">{spin(order.id)||<Check className="w-3.5 h-3.5"/>}</button>}
      {order.status === "CONFIRMED"  && <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id,"IN_KITCHEN"); }} disabled={!!updating} className="p-1 hover:bg-purple-50 rounded-sm text-purple-600">{spin(order.id)||<Play className="w-3.5 h-3.5"/>}</button>}
      {order.status === "IN_KITCHEN" && <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id,"READY"); }} disabled={!!updating} className="p-1 hover:bg-yellow-50 rounded-sm text-yellow-600">{spin(order.id)||<CheckCircle className="w-3.5 h-3.5"/>}</button>}
      {order.status === "READY"      && <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id,"SERVED"); }} disabled={!!updating} className="p-1 hover:bg-emerald-50 rounded-sm text-emerald-600">{spin(order.id)||<ShoppingBag className="w-3.5 h-3.5"/>}</button>}
      {order.status === "SERVED"     && <button onClick={(e) => { e.stopPropagation(); openPaymentDrawer(order); }} className="p-1 hover:bg-green-50 rounded-sm text-green-600" title="Generate Bill"><Receipt className="w-3.5 h-3.5"/></button>}
      {!["SERVED","CLOSED","CANCELLED"].includes(order.status) && (
        <button onClick={(e) => { e.stopPropagation(); setConfirm({ open:true, orderId:order.id }); }} className="p-1 hover:bg-red-50 rounded-sm text-red-500"><XCircle className="w-3.5 h-3.5"/></button>
      )}
    </div>
  );

  const liveColumns = [
    { key:"orderNumber", label:"Order ID",  render:(v)=><span className="font-semibold text-xs">{v}</span> },
    { key:"table",       label:"Table",     render:(_,r)=><span className="text-xs">Table {r.table?.number}</span> },
    { key:"total",       label:"Total",     render:(v)=><span className="font-semibold text-xs">₹{parseFloat(v).toFixed(0)}</span> },
    { key:"status",      label:"Status",    render:(v)=><span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm ${STATUS_BADGE[v]}`}>{v}</span> },
  ];
  const historyColumns = [
    { key:"orderNumber", label:"Order ID",  render:(v)=><span className="font-semibold text-xs">{v}</span> },
    { key:"table",       label:"Table",     render:(_,r)=><span className="text-xs">Table {r.table?.number}</span> },
    { key:"total",       label:"Total",     render:(v)=><span className="font-semibold text-xs">₹{parseFloat(v).toFixed(0)}</span> },
    { key:"status",      label:"Status",    render:(v)=><span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm ${STATUS_BADGE[v]||""}`}>{v}</span> },
  ];

  const tabs = [
    {
      id:"live", label:`Live Orders (${liveOrders.length})`,
      content:(
        <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin"/></div>
          : <><DataTable columns={liveColumns} data={paginatedLive} actions={liveActions} onRowClick={(o)=>{setSelectedOrder(o);setDetailOpen(true);}}/>
              <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50"><Pagination currentPage={livePage} totalPages={Math.max(1,Math.ceil(liveOrders.length/pageSize))} onPageChange={setLivePage}/></div></>}
        </div>
      ),
    },
    {
      id:"history", label:`History (${completedOrders.length})`,
      content:(
        <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin"/></div>
          : <><DataTable columns={historyColumns} data={paginatedHist} actions={(o)=><button onClick={(e)=>{e.stopPropagation();setSelectedOrder(o);setDetailOpen(true);}} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Eye className="w-3.5 h-3.5 text-blue-600"/></button>} onRowClick={(o)=>{setSelectedOrder(o);setDetailOpen(true);}}/>
              <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50"><Pagination currentPage={historyPage} totalPages={Math.max(1,Math.ceil(completedOrders.length/pageSize))} onPageChange={setHistoryPage}/></div></>}
        </div>
      ),
    },
  ];

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Orders Manager</h1>
        <div className="flex gap-2">
          <button onClick={() => { setHistorySearchInput(""); setHistoryOrders([]); setHistoryDrawerOpen(true); }}
            className="text-xs text-gray-500 hover:text-amber-600 border border-gray-200 dark:border-gray-700 px-2.5 py-1.5 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-1">
            <History className="w-3.5 h-3.5"/> Customer History
          </button>
          <button onClick={fetchOrders} className="text-xs text-gray-500 hover:text-amber-600 border border-gray-200 dark:border-gray-700 px-2.5 py-1.5 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Refresh</button>
          <button onClick={openNewOrder} className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors">
            <ShoppingCart className="w-3.5 h-3.5"/> New Order
          </button>
        </div>
      </div>

      <Tabs tabs={tabs} defaultTab="live"/>

      {/* ── NEW ORDER DRAWER ─────────────────────────────────────────────── */}
      <Drawer isOpen={newOrderOpen} onClose={()=>setNewOrderOpen(false)} title="Create New Order">
        <div className="flex flex-col h-full text-xs gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Table <span className="text-red-500">*</span></label>
              <select value={selectedTable} onChange={(e)=>setSelectedTable(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none">
                <option value="">Select table...</option>
                {tables.map((t)=><option key={t.id} value={t.id}>Table {t.number} — {t.area} ({t.status})</option>)}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Customer Name</label>
              <input value={customerName} onChange={(e)=>setCustomerName(e.target.value)} placeholder="Optional" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"/>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Order Notes</label>
            <input value={orderNotes} onChange={(e)=>setOrderNotes(e.target.value)} placeholder="e.g. Allergies, special requests..." className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"/>
          </div>
          {/* Menu */}
          <div className="flex-1 flex flex-col min-h-0 border border-gray-200 dark:border-gray-700 rounded-sm overflow-hidden">
            <div className="p-2 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
              <p className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Select Items</p>
              <div className="relative mb-2">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400"/>
                <input value={menuSearch} onChange={(e)=>setMenuSearch(e.target.value)} placeholder="Search..." className="w-full pl-7 pr-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"/>
              </div>
              <div className="flex gap-1 flex-wrap">
                <button onClick={()=>setActiveCategory("all")} className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold transition-all ${activeCategory==="all"?"bg-amber-600 text-white":"bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600"}`}>All</button>
                {categories.map((c)=><button key={c.id} onClick={()=>setActiveCategory(c.id)} className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold transition-all ${activeCategory===c.id?"bg-amber-600 text-white":"bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600"}`}>{c.name}</button>)}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {filteredItems.length===0 ? <p className="text-center text-gray-400 py-6 text-[11px]">No items found</p>
              : <div className="grid grid-cols-2 gap-1.5">
                  {filteredItems.map((item)=>{
                    const inCart=cart.find((c)=>c.menuItemId===item.id);
                    return(
                      <button key={item.id} onClick={()=>addToCart(item)} className={`text-left p-2 rounded-sm border transition-all hover:border-amber-400/70 ${inCart?"border-amber-500 bg-amber-50 dark:bg-amber-900/20":"border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50"}`}>
                        <p className="font-semibold text-[11px] text-gray-900 dark:text-white leading-tight">{item.name}</p>
                        <p className="text-[10px] text-gray-500">{item.category?.name}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="font-bold text-[11px] text-amber-600">₹{parseFloat(item.price).toFixed(0)}</span>
                          {inCart&&<span className="text-[9px] bg-amber-600 text-white px-1.5 py-0.5 rounded-sm font-bold">{inCart.quantity} added</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>}
            </div>
          </div>
          {/* Cart */}
          {cart.length>0&&(
            <div className="border border-amber-200 dark:border-amber-800/40 rounded-sm overflow-hidden">
              <div className="px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800/40 flex justify-between">
                <span className="font-bold text-amber-700 dark:text-amber-400 text-[11px]">🛒 Cart — {cartCount} item{cartCount!==1?"s":""}</span>
                <span className="font-bold text-amber-700 dark:text-amber-400">₹{cartTotal.toFixed(0)}</span>
              </div>
              <div className="max-h-40 overflow-y-auto">
                {cart.map((c)=>(
                  <div key={c.menuItemId} className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[11px] text-gray-900 dark:text-white flex-1 truncate">{c.name}</span>
                      <span className="text-[11px] text-gray-500 shrink-0">₹{(c.price*c.quantity).toFixed(0)}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={()=>updateQty(c.menuItemId,-1)} className="w-5 h-5 rounded-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 flex items-center justify-center"><Minus className="w-2.5 h-2.5"/></button>
                        <span className="w-5 text-center font-bold text-[11px]">{c.quantity}</span>
                        <button onClick={()=>updateQty(c.menuItemId,1)} className="w-5 h-5 rounded-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 flex items-center justify-center"><Plus className="w-2.5 h-2.5"/></button>
                        <button onClick={()=>removeFromCart(c.menuItemId)} className="w-5 h-5 rounded-sm hover:bg-red-50 flex items-center justify-center text-red-400 ml-0.5"><Trash2 className="w-2.5 h-2.5"/></button>
                      </div>
                    </div>
                    <input value={c.notes} onChange={(e)=>updateItemNotes(c.menuItemId,e.target.value)} placeholder="Item notes (optional)" className="mt-1 w-full text-[10px] py-0.5 px-1.5 border border-gray-200 dark:border-gray-700 rounded-sm bg-transparent text-gray-600 dark:text-gray-400 placeholder-gray-300 focus:outline-none focus:border-amber-400"/>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-2 pt-1 border-t border-gray-200 dark:border-gray-700">
            <button onClick={()=>setNewOrderOpen(false)} className="px-4 py-2 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
            <button onClick={handleCreateOrder} disabled={creatingOrder||!selectedTable||cart.length===0} className="flex-1 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white py-2 rounded-sm font-semibold flex items-center justify-center gap-1.5">
              {creatingOrder?<><Loader2 className="w-3.5 h-3.5 animate-spin"/>Placing...</>:<><ShoppingCart className="w-3.5 h-3.5"/>Place Order {cart.length>0&&`— ₹${cartTotal.toFixed(0)}`}</>}
            </button>
          </div>
        </div>
      </Drawer>

      {/* ── ORDER DETAIL DRAWER ───────────────────────────────────────────── */}
      <Drawer isOpen={detailOpen} onClose={()=>setDetailOpen(false)} title="Order Details">
        {selectedOrder&&(
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-start pb-3 border-b border-gray-100 dark:border-gray-700">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">{selectedOrder.orderNumber}</h3>
                {selectedOrder.customerName&&<p className="text-gray-500 mt-0.5">Customer: {selectedOrder.customerName}</p>}
                {selectedOrder.notes&&<p className="text-gray-400 italic mt-0.5">"{selectedOrder.notes}"</p>}
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-amber-600">Table {selectedOrder.table?.number}</div>
                <span className={`inline-block mt-1 px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm ${STATUS_BADGE[selectedOrder.status]}`}>{selectedOrder.status}</span>
              </div>
            </div>

            <ul className="space-y-2 border-b border-gray-100 dark:border-gray-700 pb-3">
              {selectedOrder.orderItems?.map((item,i)=>(
                <li key={i} className="flex justify-between">
                  <div>
                    <span className="text-gray-700 dark:text-gray-300"><span className="font-semibold text-gray-400 mr-1">{item.quantity}x</span>{item.itemName}</span>
                    {item.notes&&<p className="text-[10px] text-amber-600 italic mt-0.5">★ {item.notes}</p>}
                  </div>
                  <span className="font-medium">₹{(parseFloat(item.itemPrice)*item.quantity).toFixed(0)}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-1 text-gray-600 dark:text-gray-400">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{parseFloat(selectedOrder.subtotal||0).toFixed(0)}</span></div>
              <div className="flex justify-between"><span>Tax (GST 5%)</span><span>₹{parseFloat(selectedOrder.tax||0).toFixed(0)}</span></div>
              <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-1 border-t border-gray-100 dark:border-gray-700"><span>Total</span><span>₹{parseFloat(selectedOrder.total||0).toFixed(0)}</span></div>
            </div>

            {/* ── SERVED: Show prominent "Collect Payment" CTA ── */}
            {selectedOrder.status==="SERVED"&&(
              <div className="mt-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/40 rounded-lg">
                <p className="font-semibold text-green-800 dark:text-green-400 text-sm mb-1">✅ Order Served — Collect Payment</p>
                <p className="text-green-700 dark:text-green-500 text-[11px] mb-3">Generate the bill and collect payment to close this order.</p>
                <button onClick={()=>{setDetailOpen(false);openPaymentDrawer(selectedOrder);}} className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors">
                  <Receipt className="w-4 h-4"/> Collect Payment & Generate Bill
                </button>
              </div>
            )}

            {/* ── Other status action buttons ── */}
            {!["SERVED","CLOSED","CANCELLED"].includes(selectedOrder.status)&&(
              <div className="flex gap-2 pt-1">
                {selectedOrder.status==="PENDING"   &&<button onClick={()=>handleStatusUpdate(selectedOrder.id,"CONFIRMED")}  disabled={!!updating} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-sm font-semibold">{updating?"...":"Accept Order"}</button>}
                {selectedOrder.status==="CONFIRMED" &&<button onClick={()=>handleStatusUpdate(selectedOrder.id,"IN_KITCHEN")} disabled={!!updating} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-sm font-semibold">{updating?"...":"Send to Kitchen"}</button>}
                {selectedOrder.status==="IN_KITCHEN"&&<button onClick={()=>handleStatusUpdate(selectedOrder.id,"READY")}      disabled={!!updating} className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded-sm font-semibold">{updating?"...":"Mark Ready"}</button>}
                {selectedOrder.status==="READY"     &&<button onClick={()=>handleStatusUpdate(selectedOrder.id,"SERVED")}     disabled={!!updating} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-sm font-semibold">{updating?"...":"Serve Order"}</button>}
                <button onClick={()=>setConfirm({open:true,orderId:selectedOrder.id})} className="px-3 py-2 border border-red-300 text-red-600 rounded-sm font-semibold hover:bg-red-50">Cancel</button>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* ── PAYMENT / BILL DRAWER ─────────────────────────────────────────── */}
      <Drawer isOpen={billDrawerOpen} onClose={()=>setBillDrawerOpen(false)} title="Collect Payment & Generate Bill">
        {billOrder&&(
          <div className="space-y-5 text-xs">
            {/* Order summary header */}
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold text-sm text-gray-900 dark:text-white">{billOrder.orderNumber}</p>
                  <p className="text-gray-500 mt-0.5">Table {billOrder.table?.number}{billOrder.customerName?` • ${billOrder.customerName}`:""}</p>
                  {/* Customer phone from notes */}
                  {billOrder.notes && (() => {
                    const ph = (billOrder.notes||"").split(" | ").find(p=>p.startsWith("Phone: "))?.replace("Phone: ","");
                    return ph && ph !== "—" ? (
                      <div className="flex items-center gap-1 mt-1">
                        <Phone className="w-3 h-3 text-gray-400"/>
                        <span className="text-[11px] text-gray-500">{ph}</span>
                        <button
                          onClick={()=>{ setHistorySearchInput(ph.replace(/^\+91/,"")); lookupHistory(ph); setHistoryDrawerOpen(true); }}
                          className="text-[10px] text-amber-600 hover:underline ml-1">
                          View history
                        </button>
                      </div>
                    ) : null;
                  })()}
                </div>
                <span className="text-xs font-bold text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full">SERVED</span>
              </div>
              {/* Items list */}
              <ul className="space-y-1 border-t border-gray-200 dark:border-gray-700 pt-2">
                {billOrder.orderItems?.map((item,i)=>(
                  <li key={i} className="flex justify-between text-gray-700 dark:text-gray-300">
                    <span><span className="text-gray-400 mr-1">{item.quantity}x</span>{item.itemName}</span>
                    <span>₹{(parseFloat(item.itemPrice)*item.quantity).toFixed(0)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Add-on items — cigarettes, water bottles, etc. */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-semibold text-gray-700 dark:text-gray-300">Add-On Items</label>
                <button onClick={addBlankAddOn}
                  className="flex items-center gap-1 text-[10px] bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 px-2 py-1 rounded-sm font-semibold hover:bg-amber-100 transition-colors">
                  <PackagePlus className="w-3 h-3"/> Add Item
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mb-2">Add items not on the menu (cigarettes, water, etc.)</p>
              {addOnItems.length === 0 ? (
                <p className="text-[10px] text-gray-400 italic text-center py-2 border border-dashed border-gray-200 dark:border-gray-700 rounded-sm">No add-on items</p>
              ) : (
                <div className="space-y-1.5">
                  {addOnItems.map((item, idx) => (
                    <div key={idx} className="flex gap-1.5 items-center">
                      <input
                        placeholder="Item name"
                        value={item.name}
                        onChange={e => updateAddOn(idx, "name", e.target.value)}
                        className="flex-1 p-1.5 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-[11px] focus:ring-1 focus:ring-amber-500 outline-none"
                      />
                      <input
                        type="number" placeholder="₹ Price" min="0" step="0.5"
                        value={item.price}
                        onChange={e => updateAddOn(idx, "price", e.target.value)}
                        className="w-20 p-1.5 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-[11px] focus:ring-1 focus:ring-amber-500 outline-none"
                      />
                      <input
                        type="number" placeholder="Qty" min="1" max="50"
                        value={item.quantity}
                        onChange={e => updateAddOn(idx, "quantity", e.target.value)}
                        className="w-12 p-1.5 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-[11px] focus:ring-1 focus:ring-amber-500 outline-none"
                      />
                      <button onClick={() => removeAddOn(idx)}
                        className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-sm">
                        <X className="w-3.5 h-3.5"/>
                      </button>
                    </div>
                  ))}
                  {addOnTotal > 0 && (
                    <div className="flex justify-between text-[11px] font-semibold text-amber-600 pt-1 border-t border-gray-100 dark:border-gray-800">
                      <span>Add-ons subtotal</span><span>₹{addOnTotal.toFixed(0)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Discount field */}
            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Discount (%)</label>
              <input
                type="number" min="0" max="100" step="1"
                value={discount}
                onChange={(e)=>setDiscount(e.target.value)}
                placeholder="0"
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
              />
              <p className="text-[10px] text-gray-400 mt-1">Leave blank for no discount</p>
            </div>

            {/* Bill preview */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3 space-y-1.5">
              <p className="font-bold text-gray-800 dark:text-gray-200 pb-1.5 border-b border-gray-100 dark:border-gray-700">Bill Summary</p>
              <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Subtotal</span><span>₹{billSubtotal.toFixed(0)}</span></div>
              {addOnTotal > 0 && <div className="flex justify-between text-amber-600 dark:text-amber-400 text-[10px]"><span>Incl. add-ons (₹{addOnTotal.toFixed(0)})</span><span></span></div>}
              {discountAmt>0&&<div className="flex justify-between text-green-600 dark:text-green-400"><span>Discount ({discount}%)</span><span>-₹{discountAmt.toFixed(0)}</span></div>}
              <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>CGST (2.5%)</span><span>₹{(taxAmt/2).toFixed(0)}</span></div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>SGST (2.5%)</span><span>₹{(taxAmt/2).toFixed(0)}</span></div>
              <div className="flex justify-between font-black text-base text-gray-900 dark:text-white pt-1.5 border-t border-gray-200 dark:border-gray-700">
                <span>TOTAL</span><span className="text-amber-600">₹{billTotal.toFixed(0)}</span>
              </div>
            </div>

            {/* Payment Mode */}
            <div>
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-2">Payment Mode <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-4 gap-2">
                {PAYMENT_MODES.map(({value,label,Icon})=>(
                  <button
                    key={value}
                    onClick={()=>setPaymentMode(value)}
                    className={`flex flex-col items-center gap-1.5 py-3 rounded-lg border-2 transition-all ${
                      paymentMode===value
                        ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400"
                        : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:border-gray-300"
                    }`}
                  >
                    <Icon className="w-5 h-5"/>
                    <span className="text-[10px] font-bold">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Amount to collect highlight */}
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-lg p-3 text-center">
              <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">Amount to Collect</p>
              <p className="text-3xl font-black text-amber-600 mt-0.5">₹{billTotal.toFixed(0)}</p>
              <p className="text-[10px] text-amber-600 dark:text-amber-500 mt-0.5">via {PAYMENT_MODES.find(m=>m.value===paymentMode)?.label}</p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 pt-1 border-t border-gray-200 dark:border-gray-700">
              <button onClick={()=>setBillDrawerOpen(false)} className="px-4 py-2.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                Back
              </button>
              <button
                onClick={handleGenerateBill}
                disabled={generatingBill}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                {generatingBill
                  ? <><Loader2 className="w-4 h-4 animate-spin"/>Generating...</>
                  : <><Receipt className="w-4 h-4"/>Confirm Payment — ₹{billTotal.toFixed(0)}</>}
              </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center">Bill + Invoice will be auto-generated and available in Billing & Invoices sections.</p>
          </div>
        )}
      </Drawer>

      {/* ── CUSTOMER HISTORY DRAWER ───────────────────────────────────────── */}
      <Drawer isOpen={historyDrawerOpen} onClose={()=>setHistoryDrawerOpen(false)} title="Customer Order History">
        <div className="flex flex-col gap-4 text-xs">
          {/* Phone search */}
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
              <Phone className="w-3.5 h-3.5 inline mr-1"/>Customer Mobile Number
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[11px] font-semibold">+91</span>
                <input
                  type="tel" inputMode="numeric" placeholder="98765 43210"
                  value={historySearchInput}
                  onChange={e => setHistorySearchInput(e.target.value.replace(/\D/g,"").slice(0,10))}
                  onKeyDown={e => e.key==="Enter" && lookupHistory(historySearchInput)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>
              <button
                onClick={() => lookupHistory(historySearchInput)}
                disabled={historyLoading}
                className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 rounded-sm font-semibold flex items-center gap-1 disabled:opacity-60">
                {historyLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> : <Search className="w-3.5 h-3.5"/>}
                Search
              </button>
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Search orders placed via QR by this customer's phone number</p>
          </div>

          {/* Results */}
          {historyLoading && (
            <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 text-amber-600 animate-spin"/></div>
          )}

          {!historyLoading && historyOrders.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-gray-700 dark:text-gray-300">
                  <User className="w-3.5 h-3.5 inline mr-1"/>
                  {historyOrders[0]?.customerName || "Guest"} — {historyOrders.length} order{historyOrders.length>1?"s":""}
                </p>
                <p className="text-[10px] text-gray-400">
                  Total spent: ₹{historyOrders.reduce((s,o)=>s+parseFloat(o.total||0),0).toFixed(0)}
                </p>
              </div>
              {historyOrders.map(order => (
                <div key={order.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-sm p-3 bg-white dark:bg-gray-800 hover:border-amber-300 dark:hover:border-amber-700 transition-colors">
                  <div className="flex justify-between items-start mb-1.5">
                    <div>
                      <span className="font-bold text-gray-900 dark:text-white">{order.orderNumber}</span>
                      <span className="ml-2 text-gray-400">Table {order.table?.number}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-amber-600">₹{parseFloat(order.total||0).toFixed(0)}</span>
                      <div className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm mt-0.5 inline-block ml-1 ${
                        order.status==="CLOSED"?"bg-gray-100 text-gray-500":
                        order.status==="CANCELLED"?"bg-red-50 text-red-500":
                        "bg-green-50 text-green-700"}`}>
                        {order.status}
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] text-gray-500 mb-1.5">
                    {new Date(order.createdAt).toLocaleString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}
                  </div>
                  <div className="space-y-0.5">
                    {order.orderItems?.map((item,i) => (
                      <div key={i} className="flex justify-between text-[11px]">
                        <span className="text-gray-600 dark:text-gray-400"><span className="text-gray-400 mr-1">{item.quantity}x</span>{item.itemName}</span>
                        <span className="text-gray-500">₹{parseFloat(item.subtotal||0).toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                  {order.bill && (
                    <div className="mt-1.5 pt-1.5 border-t border-gray-100 dark:border-gray-700 flex justify-between text-[10px]">
                      <span className="text-gray-400">Bill: {order.bill.billNumber}</span>
                      <span className="uppercase font-semibold text-gray-500">{order.bill.paymentMode}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!historyLoading && historyOrders.length === 0 && historyPhone && (
            <div className="text-center py-10">
              <History className="w-8 h-8 text-gray-300 mx-auto mb-2"/>
              <p className="text-gray-400">No orders found for +91{historyPhone}</p>
              <p className="text-[10px] text-gray-300 mt-1">Orders placed via QR scanning will appear here</p>
            </div>
          )}
        </div>
      </Drawer>

      {/* Confirm Cancel */}
      <ConfirmDialog
        isOpen={confirm.open}
        title="Cancel Order?"
        message="This will cancel the order and notify the kitchen. This cannot be undone."
        confirmLabel="Yes, Cancel Order"
        onConfirm={handleCancelConfirm}
        onCancel={()=>setConfirm({open:false,orderId:null})}
      />
    </div>
  );
}
