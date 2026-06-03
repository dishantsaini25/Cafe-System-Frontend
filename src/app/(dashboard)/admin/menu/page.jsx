"use client";

import { useState, useEffect, useCallback } from "react";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import Tabs from "@/components/ui/Tabs";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { menuService } from "@/services/menu.service";
import { toast } from "react-toastify";
import { Edit, Trash2, Plus, FolderPlus, Loader2, ToggleLeft, ToggleRight } from "lucide-react";

export default function MenuPage() {
  const [items, setItems]               = useState([]);
  const [categories, setCategories]     = useState([]);
  const [totalItems, setTotalItems]     = useState(0);
  const [currentPage, setCurrentPage]   = useState(1);
  const [loading, setLoading]           = useState(true);
  const [saving, setSaving]             = useState(false);
  const [drawerOpen, setDrawerOpen]     = useState(false);
  const [drawerType, setDrawerType]     = useState("item");
  const [editingItem, setEditingItem]   = useState(null);
  const [confirm, setConfirm]           = useState({ open: false, id: null, type: "" });
  const pageSize = 8;

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [itemsRes, cats] = await Promise.all([
        menuService.getItems({ page: currentPage, limit: pageSize }),
        menuService.getCategories(),
      ]);
      setItems(itemsRes.data || []);
      setTotalItems(itemsRes.pagination?.total || 0);
      setCategories(cats);
    } catch { toast.error("Failed to load menu"); }
    finally { setLoading(false); }
  }, [currentPage]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openItemDrawer = (item = null) => { setEditingItem(item); setDrawerType("item"); setDrawerOpen(true); };
  const openCatDrawer  = ()            => { setDrawerType("category"); setDrawerOpen(true); };

  const saveItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.target);
    const body = new FormData();
    body.append("name",        fd.get("name"));
    body.append("categoryId",  fd.get("categoryId"));
    body.append("price",       fd.get("price"));
    body.append("description", fd.get("description") || "");
    if (e.target.image?.files[0]) body.append("image", e.target.image.files[0]);

    try {
      if (editingItem) {
        const updated = await menuService.updateItem(editingItem.id, body);
        setItems((prev) => prev.map((i) => (i.id === editingItem.id ? updated : i)));
        toast.success("Menu item updated");
      } else {
        await menuService.createItem(body);
        toast.success("Menu item added");
        await fetchAll();
      }
      setDrawerOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally { setSaving(false); }
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.target);
    try {
      await menuService.createCategory({ name: fd.get("categoryName"), description: fd.get("description") || "" });
      toast.success("Category created");
      const cats = await menuService.getCategories();
      setCategories(cats);
      setDrawerOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create category");
    } finally { setSaving(false); }
  };

  const handleDeleteItem = async () => {
    setConfirm({ open: false, id: null, type: "" });
    try {
      await menuService.deleteItem(confirm.id);
      setItems((prev) => prev.filter((i) => i.id !== confirm.id));
      toast.success("Item deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleDeleteCategory = async () => {
    setConfirm({ open: false, id: null, type: "" });
    try {
      await menuService.deleteCategory(confirm.id);
      setCategories((prev) => prev.filter((c) => c.id !== confirm.id));
      toast.success("Category removed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleToggle = async (id) => {
    try {
      const r = await menuService.toggleAvailability(id);
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, isAvailable: r.isAvailable } : i)));
      toast.success(r.isAvailable ? "Item enabled" : "Item disabled");
    } catch { toast.error("Toggle failed"); }
  };

  const columns = [
    { key: "name",        label: "Item",     render: (v) => <span className="font-semibold text-xs">{v}</span> },
    { key: "category",    label: "Category", render: (_, r) => <span className="text-xs text-gray-500">{r.category?.name}</span> },
    { key: "price",       label: "Price",    render: (v) => <span className="font-medium text-xs">₹{parseFloat(v).toFixed(0)}</span> },
    { key: "isAvailable", label: "Status",   render: (v, r) => (
      <button onClick={(e) => { e.stopPropagation(); handleToggle(r.id); }} title="Toggle availability">
        {v ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
      </button>
    )},
  ];

  const actions = (item) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); openItemDrawer(item); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Edit className="w-3.5 h-3.5 text-blue-600" /></button>
      <button onClick={(e) => { e.stopPropagation(); setConfirm({ open: true, id: item.id, type: "item" }); }} className="p-1 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-sm"><Trash2 className="w-3.5 h-3.5 text-red-600" /></button>
    </div>
  );

  const itemsTab = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
      {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
      : <><DataTable columns={columns} data={items} actions={actions} onRowClick={openItemDrawer} />
          <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50">
            <Pagination currentPage={currentPage} totalPages={Math.max(1, Math.ceil(totalItems/pageSize))} onPageChange={setCurrentPage} />
          </div></>}
    </div>
  );

  const categoriesTab = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 p-4 shadow-sm">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {categories.map((cat) => (
          <div key={cat.id} className="p-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-sm flex items-center justify-between">
            <div>
              <p className="font-semibold text-xs text-gray-700 dark:text-gray-300">{cat.name}</p>
              <p className="text-[10px] text-gray-400">{cat.itemCount ?? cat._count?.menuItems ?? 0} items</p>
            </div>
            <button onClick={() => setConfirm({ open: true, id: cat.id, type: "category" })} className="p-1 hover:bg-red-50 rounded-sm">
              <Trash2 className="w-3 h-3 text-red-400" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Menu Management</h1>
        <div className="flex gap-2">
          <button onClick={openCatDrawer} className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"><FolderPlus className="w-3.5 h-3.5" /> Add Category</button>
          <button onClick={() => openItemDrawer()} className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"><Plus className="w-3.5 h-3.5" /> Add Item</button>
        </div>
      </div>

      <Tabs tabs={[{ id:"items", label:"Menu Items", content: itemsTab }, { id:"categories", label:"Categories", content: categoriesTab }]} defaultTab="items" />

      {/* Drawer */}
      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title={drawerType==="item" ? (editingItem ? "Edit Item" : "Add New Item") : "Add Category"}>
        {drawerType === "item" ? (
          <form onSubmit={saveItem} className="space-y-3.5 text-xs">
            <div><label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Item Name</label>
              <input name="name" defaultValue={editingItem?.name} placeholder="e.g. Cappuccino" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                <select name="categoryId" defaultValue={editingItem?.categoryId || editingItem?.category?.id || ""} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" required>
                  <option value="">Select...</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div><label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Price (₹)</label>
                <input name="price" type="number" step="0.01" defaultValue={editingItem?.price} placeholder="180" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" required /></div>
            </div>
            <div><label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea name="description" defaultValue={editingItem?.description} rows={2} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none resize-none" /></div>
            <div><label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Image (optional)</label>
              <input name="image" type="file" accept="image/*" className="w-full text-xs text-gray-600 dark:text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded file:text-xs file:bg-amber-50 file:text-amber-700 file:border-0 hover:file:bg-amber-100" /></div>
            <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-3 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
              <button type="submit" disabled={saving} className="px-3 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm flex items-center gap-1">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}{saving ? "Saving..." : "Save Item"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={saveCategory} className="space-y-4 text-xs">
            <div><label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Category Name</label>
              <input name="categoryName" placeholder="e.g. Beverages" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" required /></div>
            <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-3 py-1.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
              <button type="submit" disabled={saving} className="px-3 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm flex items-center gap-1">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}{saving ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        )}
      </Drawer>

      <ConfirmDialog
        isOpen={confirm.open}
        title={confirm.type === "item" ? "Delete Menu Item?" : "Delete Category?"}
        message={confirm.type === "item" ? "This item will be removed from the menu permanently." : "This category will be deactivated."}
        confirmLabel="Yes, Delete"
        onConfirm={confirm.type === "item" ? handleDeleteItem : handleDeleteCategory}
        onCancel={() => setConfirm({ open: false, id: null, type: "" })}
      />
    </div>
  );
}
