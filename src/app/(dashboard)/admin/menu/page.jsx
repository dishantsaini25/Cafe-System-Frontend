"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Drawer        from "@/components/ui/Drawer";
import Pagination    from "@/components/ui/Pagination";
import DataTable     from "@/components/ui/DataTable";
import Tabs          from "@/components/ui/Tabs";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { menuService } from "@/services/menu.service";
import { toast }     from "react-toastify";
import {
  Edit, Trash2, Plus, FolderPlus, Loader2,
  ToggleLeft, ToggleRight, ImageIcon, RefreshCw,
} from "lucide-react";

const inputCls = "w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all";
const labelCls = "block font-medium text-gray-700 dark:text-gray-300 mb-1";

export default function MenuPage() {
  const [items,       setItems]       = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [totalItems,  setTotalItems]  = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);

  // Drawer state
  const [drawerOpen,   setDrawerOpen]   = useState(false);
  const [drawerType,   setDrawerType]   = useState("item"); // "item" | "category"
  const [editingItem,  setEditingItem]  = useState(null);
  const [editingCat,   setEditingCat]   = useState(null);
  const formRef = useRef(null);

  // Confirm dialog
  const [confirm, setConfirm] = useState({ open: false, id: null, type: "", name: "" });

  const pageSize = 8;

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchItems = useCallback(async (page = currentPage) => {
    setLoading(true);
    try {
      const res = await menuService.getItems({ page, limit: pageSize });
      setItems(res.data || []);
      setTotalItems(res.pagination?.total || 0);
    } catch { toast.error("Failed to load menu items"); }
    finally { setLoading(false); }
  }, [currentPage]);

  const fetchCategories = useCallback(async () => {
    try {
      const cats = await menuService.getCategories();
      setCategories(cats || []);
    } catch { toast.error("Failed to load categories"); }
  }, []);

  const fetchAll = useCallback(async () => {
    await Promise.all([fetchItems(), fetchCategories()]);
  }, [fetchItems, fetchCategories]);

  useEffect(() => { fetchAll(); }, []);
  useEffect(() => { fetchItems(currentPage); }, [currentPage]);

  // ── Open Drawers ───────────────────────────────────────────────────────────
  const openItemDrawer = (item = null) => {
    setEditingItem(item);
    setEditingCat(null);
    setDrawerType("item");
    setDrawerOpen(true);
  };

  const openCatDrawer = (cat = null) => {
    setEditingCat(cat);
    setEditingItem(null);
    setDrawerType("category");
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditingItem(null);
    setEditingCat(null);
  };

  // ── Save Item (Create / Update) ────────────────────────────────────────────
  const saveItem = async (e) => {
    e.preventDefault();
    setSaving(true);

    // Build FormData — multer on backend handles the file
    const raw  = new FormData(e.target);
    const body = new FormData();

    const name       = raw.get("name")?.trim();
    const categoryId = raw.get("categoryId");
    const price      = raw.get("price");
    const description= raw.get("description")?.trim() || "";
    const imageFile  = e.target.image?.files?.[0];

    if (!name)       { toast.warning("Item name is required"); setSaving(false); return; }
    if (!categoryId) { toast.warning("Please select a category"); setSaving(false); return; }
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      toast.warning("Enter a valid price"); setSaving(false); return;
    }

    body.append("name",        name);
    body.append("categoryId",  categoryId);
    body.append("price",       price);
    body.append("description", description);
    if (imageFile) body.append("image", imageFile);

    try {
      if (editingItem) {
        const updated = await menuService.updateItem(editingItem.id, body);
        setItems((prev) => prev.map((i) => (i.id === editingItem.id ? updated : i)));
        toast.success(`"${updated.name}" updated ✓`);
      } else {
        await menuService.createItem(body);
        toast.success(`"${name}" added to menu ✓`);
        // Reset to page 1 and refetch
        setCurrentPage(1);
        await fetchItems(1);
      }
      closeDrawer();
    } catch (err) {
      const msg = err.response?.data?.details?.[0]?.message
                || err.response?.data?.message
                || "Save failed";
      toast.error(msg);
    } finally { setSaving(false); }
  };

  // ── Save Category (Create / Update) ───────────────────────────────────────
  const saveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd   = new FormData(e.target);
    const name = fd.get("categoryName")?.trim();
    const desc = fd.get("description")?.trim() || "";

    if (!name) { toast.warning("Category name is required"); setSaving(false); return; }

    try {
      if (editingCat) {
        await menuService.updateCategory(editingCat.id, { name, description: desc });
        toast.success(`Category "${name}" updated ✓`);
      } else {
        await menuService.createCategory({ name, description: desc });
        toast.success(`Category "${name}" created ✓`);
      }
      await fetchCategories();
      closeDrawer();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to save category";
      toast.error(msg);
    } finally { setSaving(false); }
  };

  // ── Delete Item ────────────────────────────────────────────────────────────
  const handleDeleteItem = async () => {
    const { id, name } = confirm;
    setConfirm({ open: false, id: null, type: "", name: "" });
    try {
      await menuService.deleteItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setTotalItems((t) => t - 1);
      toast.success(`"${name}" deleted`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  // ── Delete Category ────────────────────────────────────────────────────────
  const handleDeleteCategory = async () => {
    const { id, name } = confirm;
    setConfirm({ open: false, id: null, type: "", name: "" });
    try {
      await menuService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success(`Category "${name}" removed`);
      // Also refresh items — they might reference this category
      await fetchItems(1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  // ── Toggle availability ────────────────────────────────────────────────────
  const handleToggle = async (item) => {
    try {
      const r = await menuService.toggleAvailability(item.id);
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, isAvailable: r.isAvailable } : i)));
      toast.success(`"${item.name}" ${r.isAvailable ? "enabled" : "disabled"}`);
    } catch { toast.error("Toggle failed"); }
  };

  // ── Table Columns ──────────────────────────────────────────────────────────
  const columns = [
    {
      key: "imageUrl", label: "",
      render: (v, r) => v
        ? <img src={v} alt={r.name} className="w-8 h-8 object-cover rounded-sm border border-gray-200 dark:border-gray-700" />
        : <div className="w-8 h-8 rounded-sm bg-gray-100 dark:bg-gray-700 flex items-center justify-center"><ImageIcon className="w-4 h-4 text-gray-400" /></div>,
    },
    { key: "name",     label: "Item",     render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">{v}</span> },
    { key: "category", label: "Category", render: (_, r) => <span className="text-xs text-gray-500 dark:text-gray-400">{r.category?.name || "—"}</span> },
    { key: "price",    label: "Price",    render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">₹{parseFloat(v).toFixed(0)}</span> },
    {
      key: "isAvailable", label: "Status",
      render: (v, r) => (
        <button
          onClick={(e) => { e.stopPropagation(); handleToggle(r); }}
          title={v ? "Click to disable" : "Click to enable"}
          className="flex items-center gap-1"
        >
          {v
            ? <><ToggleRight className="w-5 h-5 text-green-600" /><span className="text-[9px] text-green-600 font-semibold uppercase">Active</span></>
            : <><ToggleLeft  className="w-5 h-5 text-gray-400" /><span className="text-[9px] text-gray-400 font-semibold uppercase">Off</span></>}
        </button>
      ),
    },
  ];

  const rowActions = (item) => (
    <div className="flex gap-1">
      <button
        onClick={(e) => { e.stopPropagation(); openItemDrawer(item); }}
        className="p-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-sm transition-colors"
        title="Edit"
      >
        <Edit className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); setConfirm({ open: true, id: item.id, type: "item", name: item.name }); }}
        className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-sm transition-colors"
        title="Delete"
      >
        <Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
      </button>
    </div>
  );

  // ── Items Tab ──────────────────────────────────────────────────────────────
  const itemsTab = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
      {loading ? (
        <div className="flex justify-center py-14"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-14">
          <p className="text-sm text-gray-500 dark:text-gray-400">No menu items yet</p>
          <button onClick={() => openItemDrawer()} className="mt-3 text-xs text-amber-600 hover:underline">+ Add your first item</button>
        </div>
      ) : (
        <>
          <DataTable columns={columns} data={items} actions={rowActions} onRowClick={openItemDrawer} />
          <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
            <Pagination
              currentPage={currentPage}
              totalPages={Math.max(1, Math.ceil(totalItems / pageSize))}
              onPageChange={setCurrentPage}
            />
          </div>
        </>
      )}
    </div>
  );

  // ── Categories Tab ─────────────────────────────────────────────────────────
  const categoriesTab = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 p-4 shadow-sm">
      {categories.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-sm text-gray-500">No categories yet</p>
          <button onClick={() => openCatDrawer()} className="mt-3 text-xs text-amber-600 hover:underline">+ Add first category</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {categories.map((cat) => {
            const count = items.filter((i) => i.category?.id === cat.id || i.categoryId === cat.id).length;
            return (
              <div key={cat.id} className="p-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-sm group hover:border-amber-400/50 transition-all">
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <p className="font-semibold text-xs text-gray-800 dark:text-gray-200 truncate">{cat.name}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {cat.itemCount ?? count} item{(cat.itemCount ?? count) !== 1 ? "s" : ""}
                    </p>
                    {cat.description && (
                      <p className="text-[10px] text-gray-400 truncate mt-0.5">{cat.description}</p>
                    )}
                  </div>
                  <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openCatDrawer(cat)}
                      className="p-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-sm"
                      title="Edit category"
                    >
                      <Edit className="w-3 h-3 text-blue-500" />
                    </button>
                    <button
                      onClick={() => setConfirm({ open: true, id: cat.id, type: "category", name: cat.name })}
                      className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-sm"
                      title="Delete category"
                    >
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Page Header */}
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Menu Management</h1>
        <div className="flex gap-2">
          <button
            onClick={fetchAll}
            className="p-1.5 border border-gray-200 dark:border-gray-700 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-500 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => openCatDrawer()}
            className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5" /> Add Category
          </button>
          <button
            onClick={() => openItemDrawer()}
            className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add Item
          </button>
        </div>
      </div>

      <Tabs
        tabs={[
          { id: "items",      label: `Menu Items (${totalItems})`, content: itemsTab },
          { id: "categories", label: `Categories (${categories.length})`, content: categoriesTab },
        ]}
        defaultTab="items"
      />

      {/* ── Item Drawer ───────────────────────────────────────────────────── */}
      <Drawer
        isOpen={drawerOpen && drawerType === "item"}
        onClose={closeDrawer}
        title={editingItem ? `Edit — ${editingItem.name}` : "Add New Menu Item"}
      >
        {/* key forces complete re-mount when switching between add and edit */}
        <form
          key={editingItem?.id || "new-item"}
          ref={formRef}
          onSubmit={saveItem}
          className="space-y-3.5 text-xs"
        >
          {/* Item Name */}
          <div>
            <label className={labelCls}>Item Name <span className="text-red-500">*</span></label>
            <input
              name="name"
              defaultValue={editingItem?.name || ""}
              placeholder="e.g. Cappuccino"
              className={inputCls}
              required
            />
          </div>

          {/* Category + Price row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Category <span className="text-red-500">*</span></label>
              {/* key forces select to re-render with correct default when editingItem changes */}
              <select
                key={`cat-${editingItem?.id || "new"}`}
                name="categoryId"
                defaultValue={editingItem?.categoryId || editingItem?.category?.id || ""}
                className={inputCls}
                required
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Price (₹) <span className="text-red-500">*</span></label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                defaultValue={editingItem?.price ? parseFloat(editingItem.price).toFixed(2) : ""}
                placeholder="e.g. 180"
                className={inputCls}
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className={labelCls}>Description <span className="text-gray-400">(optional)</span></label>
            <textarea
              name="description"
              defaultValue={editingItem?.description || ""}
              rows={2}
              placeholder="Brief description of the item..."
              className={`${inputCls} resize-none`}
            />
          </div>

          {/* Image */}
          <div>
            <label className={labelCls}>
              Item Image <span className="text-gray-400">(optional, max 10MB)</span>
            </label>
            {editingItem?.imageUrl && (
              <div className="mb-2 flex items-center gap-2">
                <img src={editingItem.imageUrl} alt="current" className="w-12 h-12 object-cover rounded-sm border border-gray-200" />
                <span className="text-[10px] text-gray-400">Current image — upload new to replace</span>
              </div>
            )}
            <input
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="w-full text-xs text-gray-600 dark:text-gray-400 file:mr-2 file:py-1 file:px-3 file:rounded-sm file:text-xs file:bg-amber-50 file:text-amber-700 file:border file:border-amber-200 hover:file:bg-amber-100 transition-all"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeDrawer}
              className="px-3.5 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm flex items-center gap-1.5 disabled:opacity-60 transition-colors"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? "Saving..." : editingItem ? "Update Item" : "Add Item"}
            </button>
          </div>
        </form>
      </Drawer>

      {/* ── Category Drawer ───────────────────────────────────────────────── */}
      <Drawer
        isOpen={drawerOpen && drawerType === "category"}
        onClose={closeDrawer}
        title={editingCat ? `Edit — ${editingCat.name}` : "Add New Category"}
      >
        <form
          key={editingCat?.id || "new-cat"}
          onSubmit={saveCategory}
          className="space-y-4 text-xs"
        >
          <div>
            <label className={labelCls}>Category Name <span className="text-red-500">*</span></label>
            <input
              name="categoryName"
              defaultValue={editingCat?.name || ""}
              placeholder="e.g. Cold Beverages"
              className={inputCls}
              required
            />
          </div>
          <div>
            <label className={labelCls}>Description <span className="text-gray-400">(optional)</span></label>
            <input
              name="description"
              defaultValue={editingCat?.description || ""}
              placeholder="Short description..."
              className={inputCls}
            />
          </div>

          <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeDrawer}
              className="px-3.5 py-1.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm flex items-center gap-1.5 disabled:opacity-60 transition-colors"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? "Saving..." : editingCat ? "Update Category" : "Create Category"}
            </button>
          </div>
        </form>
      </Drawer>

      {/* ── Confirm Delete ────────────────────────────────────────────────── */}
      <ConfirmDialog
        isOpen={confirm.open}
        title={confirm.type === "item" ? `Delete "${confirm.name}"?` : `Delete Category "${confirm.name}"?`}
        message={
          confirm.type === "item"
            ? "This menu item will be permanently removed and cannot be recovered."
            : "This category will be deactivated. Existing items won't be deleted but won't appear in the menu."
        }
        confirmLabel="Yes, Delete"
        onConfirm={confirm.type === "item" ? handleDeleteItem : handleDeleteCategory}
        onCancel={() => setConfirm({ open: false, id: null, type: "", name: "" })}
      />
    </div>
  );
}
