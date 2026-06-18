"use client";
/**
 * /admin/growth — Growth & Ops Suite
 * Tab 1: Upsell Pairs manager
 * Tab 2: Loyalty Cards manager
 */
import { useState, useEffect, useCallback } from "react";
import Tabs from "@/components/ui/Tabs";
import Drawer from "@/components/ui/Drawer";
import DataTable from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";
import { upsellAdminService } from "@/services/upsell.service";
import { loyaltyAdminService } from "@/services/loyalty.service";
import { menuService } from "@/services/menu.service";
import { toast } from "react-toastify";
import {
  Plus, Trash2, Loader2, Star, Gift,
  TrendingUp, Search, ToggleLeft, ToggleRight,
  Award, Phone, Edit,
} from "lucide-react";

// ── Upsell Manager ────────────────────────────────────────────────────────────
function UpsellManager() {
  const [pairs,   setPairs]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuItems,  setMenuItems]  = useState([]);
  const [saving,     setSaving]     = useState(false);
  const [deleting,   setDeleting]   = useState(null);
  const [form, setForm] = useState({ triggerItemId: "", suggestedItemId: "", message: "" });
  const pageSize = 15;

  const fetchPairs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await upsellAdminService.getAll({ page, limit: pageSize });
      setPairs(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch { toast.error("Failed to load upsell pairs"); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchPairs(); }, [fetchPairs]);

  const openDrawer = async () => {
    setForm({ triggerItemId: "", suggestedItemId: "", message: "" });
    setDrawerOpen(true);
    if (!menuItems.length) {
      try {
        const res = await menuService.getItems({ limit: 200, available: "true" });
        setMenuItems(res.data || []);
      } catch { toast.error("Failed to load menu items"); }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.triggerItemId || !form.suggestedItemId) { toast.warning("Select both items"); return; }
    if (form.triggerItemId === form.suggestedItemId)  { toast.warning("Items must be different"); return; }
    setSaving(true);
    try {
      await upsellAdminService.create(form);
      toast.success("Upsell pair created!");
      setDrawerOpen(false);
      await fetchPairs();
    } catch (err) { toast.error(err.response?.data?.message || "Create failed"); }
    finally { setSaving(false); }
  };

  const handleToggle = async (id) => {
    try {
      await upsellAdminService.toggle(id);
      setPairs(prev => prev.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
    } catch { toast.error("Toggle failed"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this upsell pair?")) return;
    setDeleting(id);
    try {
      await upsellAdminService.delete(id);
      toast.success("Pair deleted");
      await fetchPairs();
    } catch { toast.error("Delete failed"); }
    finally { setDeleting(null); }
  };

  const columns = [
    { key: "triggerItem",   label: "When customer adds",   render: (_, r) => <span className="font-semibold text-xs">{r.triggerItem?.name}</span> },
    { key: "suggestedItem", label: "Suggest",              render: (_, r) => <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">{r.suggestedItem?.name}</span> },
    { key: "suggestedItem", label: "Price",                render: (_, r) => <span className="text-xs">Rs.{parseFloat(r.suggestedItem?.price||0).toFixed(0)}</span> },
    { key: "message",       label: "Custom Message",       render: (v) => <span className="text-xs text-gray-400 line-clamp-1 max-w-[160px]">{v || "—"}</span> },
    { key: "isActive",      label: "Active",               render: (v, r) => (
      <button onClick={e => { e.stopPropagation(); handleToggle(r.id); }}
        className="flex items-center gap-1 text-xs font-semibold">
        {v
          ? <ToggleRight className="w-5 h-5 text-green-500" />
          : <ToggleLeft  className="w-5 h-5 text-gray-400" />}
        <span className={v ? "text-green-600" : "text-gray-400"}>{v ? "On" : "Off"}</span>
      </button>
    )},
  ];

  const actions = (pair) => (
    <div className="flex gap-1">
      <button onClick={e => { e.stopPropagation(); handleDelete(pair.id); }}
        disabled={deleting === pair.id}
        className="p-1 hover:bg-red-50 rounded-sm">
        {deleting === pair.id
          ? <Loader2 className="w-3.5 h-3.5 animate-spin text-red-400" />
          : <Trash2  className="w-3.5 h-3.5 text-red-500" />}
      </button>
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          When a customer adds an item, a smart popup suggests a pairing.
        </p>
        <button onClick={openDrawer}
          className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 shadow-sm">
          <Plus className="w-3.5 h-3.5" /> Add Pair
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {loading
          ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
          : pairs.length === 0
            ? <div className="text-center py-10">
                <TrendingUp className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-xs text-gray-400">No upsell pairs yet. Add your first pairing!</p>
              </div>
            : <DataTable columns={columns} data={pairs} actions={actions} />}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={page} totalPages={Math.max(1, Math.ceil(total/pageSize))} onPageChange={setPage} />
        </div>
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Add Upsell Pair">
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="rounded-lg p-3 text-xs bg-amber-50 dark:bg-amber-900/20 border border-amber-200/40 dark:border-amber-800/30">
            <p className="text-amber-700 dark:text-amber-400 font-semibold mb-1">How it works</p>
            <p className="text-amber-600 dark:text-amber-500">Customer adds "Trigger Item" → popup shows "Suggested Item" with your custom message.</p>
          </div>
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Trigger Item (when added) <span className="text-red-500">*</span></label>
            <select value={form.triggerItemId} onChange={e => setForm(f => ({ ...f, triggerItemId: e.target.value }))}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none">
              <option value="">Select item...</option>
              {menuItems.map(i => <option key={i.id} value={i.id}>{i.name} — Rs.{parseFloat(i.price).toFixed(0)}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Suggested Item (to promote) <span className="text-red-500">*</span></label>
            <select value={form.suggestedItemId} onChange={e => setForm(f => ({ ...f, suggestedItemId: e.target.value }))}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none">
              <option value="">Select item...</option>
              {menuItems.map(i => <option key={i.id} value={i.id}>{i.name} — Rs.{parseFloat(i.price).toFixed(0)}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Custom Popup Message (optional)</label>
            <input value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              placeholder="e.g. Cappuccino aur Brownie — perfect combo! 🍫"
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <button type="button" onClick={() => setDrawerOpen(false)}
              className="px-4 py-2 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60">
              {saving ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</> : "Save Pair"}
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}

// ── Loyalty Manager ───────────────────────────────────────────────────────────
function LoyaltyManager() {
  const [cards,   setCards]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [search,  setSearch]  = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [adjusting,  setAdjusting]  = useState(false);
  const [delta, setDelta] = useState(0);
  const [newPhone, setNewPhone] = useState("");
  const [newName,  setNewName]  = useState("");
  const [addOpen,  setAddOpen]  = useState(false);
  const [adding,   setAdding]   = useState(false);
  const pageSize = 15;

  const fetchCards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await loyaltyAdminService.getAll({ page, limit: pageSize, search: search || undefined });
      setCards(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch { toast.error("Failed to load loyalty cards"); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchCards(); }, [fetchCards]);

  const openCard = (card) => { setSelected(card); setDelta(0); setDrawerOpen(true); };

  const handleAdjust = async () => {
    if (!delta || delta === 0) { toast.warning("Enter a stamp adjustment value"); return; }
    setAdjusting(true);
    try {
      const updated = await loyaltyAdminService.adjustStamps(selected.id, delta, "Manual admin adjustment");
      toast.success(`Stamps ${delta > 0 ? "added" : "removed"} successfully`);
      setSelected(updated);
      await fetchCards();
    } catch (err) { toast.error(err.response?.data?.message || "Adjustment failed"); }
    finally { setAdjusting(false); }
  };

  const handleAddCard = async (e) => {
    e.preventDefault();
    const cleaned = newPhone.replace(/\D/g,"").slice(-10);
    if (cleaned.length < 10) { toast.warning("Enter a valid 10-digit number"); return; }
    setAdding(true);
    try {
      await loyaltyAdminService.upsertCard({ phone: `+91${cleaned}`, customerName: newName.trim() || null });
      toast.success("Loyalty card created!");
      setAddOpen(false); setNewPhone(""); setNewName("");
      await fetchCards();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to create card"); }
    finally { setAdding(false); }
  };

  function StampBadge({ count }) {
    const color = count >= 10 ? "text-amber-500" : count >= 5 ? "text-green-600" : "text-gray-500";
    return (
      <div className="flex items-center gap-1">
        <Star className={`w-3 h-3 ${color}`} fill="currentColor" />
        <span className={`font-bold text-xs ${color}`}>{count}</span>
      </div>
    );
  }

  const columns = [
    { key: "customerName", label: "Customer",    render: (v, r) => (
      <div><p className="font-semibold text-xs">{v || "Unknown"}</p><p className="text-[10px] text-gray-400">{r.phone}</p></div>
    )},
    { key: "stampsCount",  label: "Stamps",      render: (v) => <StampBadge count={v} /> },
    { key: "totalSpent",   label: "Total Spent", render: (v) => <span className="text-xs font-semibold">Rs.{Math.round(v)}</span> },
    { key: "unlockedRewards", label: "Rewards",  render: (v) => (
      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-sm ${
        v?.length ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                  : "bg-gray-50 dark:bg-gray-800 text-gray-400"}`}>
        {v?.length ? `${v.length} unlocked` : "None yet"}
      </span>
    )},
    { key: "createdAt", label: "Since", render: (v) => <span className="text-[10px] text-gray-400">{new Date(v).toLocaleDateString("en-IN")}</span> },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or phone..."
            className="w-full pl-8 pr-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-sm text-xs bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-1 focus:ring-amber-500 outline-none" />
        </div>
        <button onClick={() => setAddOpen(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 shadow-sm">
          <Plus className="w-3.5 h-3.5" /> Add Card
        </button>
      </div>

      {/* Summary pills */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: "Total Members", value: total, icon: Award, color: "text-amber-600" },
          { label: "With 5+ Stamps", value: cards.filter(c => c.stampsCount >= 5).length, icon: Star, color: "text-green-600" },
          { label: "Rewards Unlocked", value: cards.reduce((s,c) => s+(c.unlockedRewards?.length||0), 0), icon: Gift, color: "text-purple-600" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 p-2.5 text-center shadow-sm">
            <Icon className={`w-4 h-4 ${color} mx-auto mb-1`} />
            <p className="font-bold text-sm text-gray-900 dark:text-white">{value}</p>
            <p className="text-[9px] text-gray-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {loading
          ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
          : cards.length === 0
            ? <div className="text-center py-10"><Gift className="w-8 h-8 text-gray-300 mx-auto mb-2" /><p className="text-xs text-gray-400">No loyalty cards yet.</p></div>
            : <DataTable columns={columns} data={cards} onRowClick={openCard}
                actions={(c) => (
                  <button onClick={e => { e.stopPropagation(); openCard(c); }}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm">
                    <Edit className="w-3.5 h-3.5 text-blue-600" />
                  </button>
                )} />}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={page} totalPages={Math.max(1, Math.ceil(total/pageSize))} onPageChange={setPage} />
        </div>
      </div>

      {/* Card detail drawer */}
      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Loyalty Card">
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-sm border border-gray-200 dark:border-gray-800">
              <p className="font-bold text-sm text-gray-900 dark:text-white">{selected.customerName || "Unknown Customer"}</p>
              <div className="flex items-center gap-1 mt-0.5 text-gray-500"><Phone className="w-3 h-3" /><span>{selected.phone}</span></div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="text-center p-2 rounded-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                  <p className="text-2xl font-black text-amber-600">{selected.stampsCount}</p>
                  <p className="text-[9px] text-gray-400 uppercase tracking-wide">Stamps</p>
                </div>
                <div className="text-center p-2 rounded-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                  <p className="text-2xl font-black text-green-600">Rs.{Math.round(selected.totalSpent)}</p>
                  <p className="text-[9px] text-gray-400 uppercase tracking-wide">Spent</p>
                </div>
              </div>
            </div>

            {selected.unlockedRewards?.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-semibold text-gray-700 dark:text-gray-300">Unlocked Rewards</p>
                {selected.unlockedRewards.map(r => (
                  <div key={r.type} className="flex items-center gap-2 bg-green-50 dark:bg-green-950/20 border border-green-200/40 rounded-sm p-2.5">
                    <Gift className="w-4 h-4 text-green-600" />
                    <span className="text-green-700 dark:text-green-400 font-semibold">{r.label}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="border border-gray-200 dark:border-gray-700 rounded-sm p-3">
              <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Manually Adjust Stamps</p>
              <div className="flex gap-2 items-center">
                <button onClick={() => setDelta(d => d - 1)} className="w-8 h-8 rounded-sm border border-gray-300 dark:border-gray-600 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">−</button>
                <span className={`flex-1 text-center font-black text-lg ${delta > 0 ? "text-green-600" : delta < 0 ? "text-red-500" : "text-gray-400"}`}>
                  {delta > 0 ? `+${delta}` : delta}
                </span>
                <button onClick={() => setDelta(d => d + 1)} className="w-8 h-8 rounded-sm border border-gray-300 dark:border-gray-600 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">+</button>
              </div>
              <button onClick={handleAdjust} disabled={adjusting || delta === 0}
                className="w-full mt-2 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50">
                {adjusting ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</> : "Apply Adjustment"}
              </button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Add card drawer */}
      <Drawer isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Loyalty Card">
        <form onSubmit={handleAddCard} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Mobile Number <span className="text-red-500">*</span></label>
            <div className="flex gap-1 items-center border border-gray-300 dark:border-gray-600 rounded-sm overflow-hidden">
              <span className="px-2.5 py-2 bg-gray-50 dark:bg-gray-700 text-gray-500 border-r border-gray-300 dark:border-gray-600 text-xs">+91</span>
              <input type="tel" inputMode="numeric" placeholder="98765 43210"
                value={newPhone} onChange={e => setNewPhone(e.target.value.replace(/\D/g,"").slice(0,10))}
                className="flex-1 px-2 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Customer Name (optional)</label>
            <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Rahul Sharma"
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <button type="button" onClick={() => setAddOpen(false)}
              className="px-4 py-2 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={adding}
              className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60">
              {adding ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Creating...</> : "Create Card"}
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function GrowthPage() {
  return (
    <div>
      <div className="mb-4">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Growth & Ops Suite</h1>
        <p className="text-xs text-gray-400 mt-0.5">AI Upselling + Loyalty Gamification — revenue engine tools</p>
      </div>
      <Tabs
        tabs={[
          { id: "upsell",  label: "AI Upselling",      content: <UpsellManager />  },
          { id: "loyalty", label: "Loyalty Cards",     content: <LoyaltyManager /> },
        ]}
        defaultTab="upsell"
      />
    </div>
  );
}
