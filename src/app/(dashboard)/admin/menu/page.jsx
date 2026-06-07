"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Drawer        from "@/components/ui/Drawer";
import Pagination    from "@/components/ui/Pagination";
import DataTable     from "@/components/ui/DataTable";
import Tabs          from "@/components/ui/Tabs";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { menuService } from "@/services/menu.service";
import { toast } from "react-toastify";
import {
  Edit, Trash2, Plus, FolderPlus, Loader2,
  ToggleLeft, ToggleRight, ImageIcon, RefreshCw, X, Upload,
} from "lucide-react";

const inputCls = "w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all";
const labelCls = "block font-medium text-gray-700 dark:text-gray-300 mb-1";

export default function MenuPage() {
  // ── List state ────────────────────────────────────────────────────────────
  const [items,       setItems]       = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [totalItems,  setTotalItems]  = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);

  // ── Drawer state ──────────────────────────────────────────────────────────
  const [drawerOpen,  setDrawerOpen]  = useState(false);
  const [drawerType,  setDrawerType]  = useState("item");
  const [editingItem, setEditingItem] = useState(null);
  const [editingCat,  setEditingCat]  = useState(null);

  // ── Controlled item form fields ───────────────────────────────────────────
  const [itemName,     setItemName]     = useState("");
  const [itemCatId,    setItemCatId]    = useState("");
  const [itemPrice,    setItemPrice]    = useState("");
  const [itemDesc,     setItemDesc]     = useState("");

  // ── Controlled image state ────────────────────────────────────────────────
  const fileInputRef               = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);   // File object to upload
  const [previewUrl,   setPreviewUrl]   = useState(null);   // blob URL for preview
  const [existingUrl,  setExistingUrl]  = useState(null);   // URL already in DB

  // ── Confirm ───────────────────────────────────────────────────────────────
  const [confirm, setConfirm] = useState({ open:false, id:null, type:"", name:"" });

  // ── Category form fields ──────────────────────────────────────────────────
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const pageSize = 8;

  // ── Fetch helpers ─────────────────────────────────────────────────────────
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
    try { setCategories(await menuService.getCategories() || []); }
    catch { toast.error("Failed to load categories"); }
  }, []);

  const fetchAll = useCallback(async () => {
    await Promise.all([fetchItems(), fetchCategories()]);
  }, [fetchItems, fetchCategories]);

  useEffect(() => { fetchAll(); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchItems(currentPage); }, [currentPage]);

  // Revoke blob URL on cleanup
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  // ── Open item drawer ───────────────────────────────────────────────────────
  const openItemDrawer = async (item = null) => {
    // Immediately open with list data
    setItemName(item?.name || "");
    setItemCatId(item?.categoryId || item?.category?.id || "");
    setItemPrice(item?.price ? String(parseFloat(item.price)) : "");
    setItemDesc(item?.description || "");
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setExistingUrl(item?.imageUrl || null);
    setEditingItem(item);
    setEditingCat(null);
    setDrawerType("item");
    setDrawerOpen(true);

    // If editing, fetch fresh item detail from backend to get latest imageUrl
    if (item?.id) {
      try {
        const fresh = await menuService.getItemById(item.id);
        if (fresh) {
          setItemName(fresh.name || "");
          setItemCatId(fresh.categoryId || fresh.category?.id || "");
          setItemPrice(fresh.price ? String(parseFloat(fresh.price)) : "");
          setItemDesc(fresh.description || "");
          setExistingUrl(fresh.imageUrl || null);
          setEditingItem(fresh);
        }
      } catch {
        // keep list data if detail call fails
      }
    }
  };

  // ── Open category drawer ───────────────────────────────────────────────────
  const openCatDrawer = (cat = null) => {
    setCatName(cat?.name || "");
    setCatDesc(cat?.description || "");
    setEditingCat(cat);
    setEditingItem(null);
    setDrawerType("category");
    setDrawerOpen(true);
  };

  // ── Close drawer ──────────────────────────────────────────────────────────
  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditingItem(null);
    setEditingCat(null);
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setExistingUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── File selection ────────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg","image/jpg","image/png","image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("Only JPEG, PNG, WebP allowed");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Max image size is 10MB");
      e.target.value = "";
      return;
    }

    // Revoke old preview
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setExistingUrl(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Whichever image to display: new preview > existing DB url
  const displayImage = previewUrl || existingUrl;

  // ── Save item ─────────────────────────────────────────────────────────────
  const saveItem = async (e) => {
    e.preventDefault();

    const name  = itemName.trim();
    const price = parseFloat(itemPrice);

    if (!name)             { toast.warning("Item name is required");     return; }
    if (!itemCatId)        { toast.warning("Please select a category");  return; }
    if (!price || price <= 0) { toast.warning("Enter a valid price");    return; }

    setSaving(true);
    try {
      // Always use FormData so multer can handle both text fields and optional file
      const fd = new FormData();
      fd.append("name",        name);
      fd.append("categoryId",  itemCatId);
      fd.append("price",       String(price));
      fd.append("description", itemDesc.trim());

      // Only append image if user selected a NEW file
      if (selectedFile) {
        fd.append("image", selectedFile, selectedFile.name);
      }

      // Debug: log what we're sending
      console.log("[Menu] Saving item, hasFile:", !!selectedFile, selectedFile?.name);

      if (editingItem) {
        const updated = await menuService.updateItem(editingItem.id, fd);
        toast.success(`"${updated.name}" updated ✓`);
        if (selectedFile && updated.imageUrl) {
          toast.success("Image uploaded to Cloudinary ✓", { autoClose: 2000 });
        }
        // Re-fetch current page to get fresh data including imageUrl
        await fetchItems(currentPage);
      } else {
        const created = await menuService.createItem(fd);
        toast.success(`"${name}" added to menu ✓`);
        if (selectedFile && created?.imageUrl) {
          toast.success("Image uploaded to Cloudinary ✓", { autoClose: 2000 });
        }
        setCurrentPage(1);
        await fetchItems(1);
      }
      closeDrawer();
    } catch (err) {
      const msg = err.response?.data?.details?.[0]?.message
               || err.response?.data?.message
               || "Save failed";
      toast.error(msg);
      console.error("[Menu] Save error:", err.response?.data || err.message);
    } finally {
      setSaving(false);
    }
  };

  // ── Save category ─────────────────────────────────────────────────────────
  const saveCategory = async (e) => {
    e.preventDefault();
    const name = catName.trim();
    if (!name) { toast.warning("Category name is required"); return; }
    setSaving(true);
    try {
      if (editingCat) {
        await menuService.updateCategory(editingCat.id, { name, description: catDesc.trim() });
        toast.success(`Category "${name}" updated ✓`);
      } else {
        await menuService.createCategory({ name, description: catDesc.trim() });
        toast.success(`Category "${name}" created ✓`);
      }
      await fetchCategories();
      closeDrawer();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save category");
    } finally { setSaving(false); }
  };

  // ── Delete handlers ───────────────────────────────────────────────────────
  const handleDeleteItem = async () => {
    const { id, name } = confirm;
    setConfirm({ open:false, id:null, type:"", name:"" });
    try {
      await menuService.deleteItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setTotalItems((t) => t - 1);
      toast.success(`"${name}" deleted`);
    } catch (err) { toast.error(err.response?.data?.message || "Delete failed"); }
  };

  const handleDeleteCategory = async () => {
    const { id, name } = confirm;
    setConfirm({ open:false, id:null, type:"", name:"" });
    try {
      await menuService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success(`Category "${name}" removed`);
      await fetchItems(1);
    } catch (err) { toast.error(err.response?.data?.message || "Delete failed"); }
  };

  const handleToggle = async (item) => {
    try {
      const r = await menuService.toggleAvailability(item.id);
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, isAvailable: r.isAvailable } : i));
      toast.success(`"${item.name}" ${r.isAvailable ? "enabled" : "disabled"}`);
    } catch { toast.error("Toggle failed"); }
  };

  // ── Table columns ─────────────────────────────────────────────────────────
  const columns = [
    {
      key: "imageUrl", label: "",
      render: (v, r) => v
        ? <img src={v} alt={r.name} className="w-9 h-9 object-cover rounded-sm border border-gray-200 dark:border-gray-700" onError={(e) => { e.currentTarget.style.display="none"; }} />
        : <div className="w-9 h-9 rounded-sm bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <ImageIcon className="w-4 h-4 text-gray-400"/>
          </div>,
    },
    { key: "name",     label: "Item",     render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">{v}</span> },
    { key: "category", label: "Category", render: (_, r) => <span className="text-xs text-gray-500 dark:text-gray-400">{r.category?.name || "—"}</span> },
    { key: "price",    label: "Price",    render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">₹{parseFloat(v).toFixed(0)}</span> },
    {
      key: "isAvailable", label: "Status",
      render: (v, r) => (
        <button onClick={(e) => { e.stopPropagation(); handleToggle(r); }} className="flex items-center gap-1">
          {v
            ? <><ToggleRight className="w-5 h-5 text-green-600"/><span className="text-[9px] text-green-600 font-semibold uppercase">Active</span></>
            : <><ToggleLeft  className="w-5 h-5 text-gray-400"/><span className="text-[9px] text-gray-400 font-semibold uppercase">Off</span></>}
        </button>
      ),
    },
  ];

  const rowActions = (item) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); openItemDrawer(item); }} className="p-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-sm"><Edit className="w-3.5 h-3.5 text-blue-600"/></button>
      <button onClick={(e) => { e.stopPropagation(); setConfirm({ open:true, id:item.id, type:"item", name:item.name }); }} className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-sm"><Trash2 className="w-3.5 h-3.5 text-red-600"/></button>
    </div>
  );

  // ── Tabs content ──────────────────────────────────────────────────────────
  const itemsTab = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
      {loading
        ? <div className="flex justify-center py-14"><Loader2 className="w-6 h-6 text-amber-600 animate-spin"/></div>
        : items.length === 0
          ? <div className="text-center py-14">
              <p className="text-sm text-gray-500 dark:text-gray-400">No menu items yet</p>
              <button onClick={() => openItemDrawer()} className="mt-3 text-xs text-amber-600 hover:underline">+ Add your first item</button>
            </div>
          : <>
              <DataTable columns={columns} data={items} actions={rowActions} onRowClick={openItemDrawer}/>
              <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                <Pagination currentPage={currentPage} totalPages={Math.max(1, Math.ceil(totalItems/pageSize))} onPageChange={setCurrentPage}/>
              </div>
            </>}
    </div>
  );

  const categoriesTab = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 p-4 shadow-sm">
      {categories.length === 0
        ? <div className="text-center py-10">
            <p className="text-sm text-gray-500">No categories yet</p>
            <button onClick={() => openCatDrawer()} className="mt-3 text-xs text-amber-600 hover:underline">+ Add first category</button>
          </div>
        : <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {categories.map((cat) => (
              <div key={cat.id} className="p-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-sm group hover:border-amber-400/50 transition-all">
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <p className="font-semibold text-xs text-gray-800 dark:text-gray-200 truncate">{cat.name}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{cat.itemCount ?? 0} items</p>
                    {cat.description && <p className="text-[10px] text-gray-400 truncate mt-0.5">{cat.description}</p>}
                  </div>
                  <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openCatDrawer(cat)} className="p-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-sm"><Edit className="w-3 h-3 text-blue-500"/></button>
                    <button onClick={() => setConfirm({ open:true, id:cat.id, type:"category", name:cat.name })} className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-sm"><Trash2 className="w-3 h-3 text-red-400"/></button>
                  </div>
                </div>
              </div>
            ))}
          </div>}
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Menu Management</h1>
        <div className="flex gap-2">
          <button onClick={fetchAll} className="p-1.5 border border-gray-200 dark:border-gray-700 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-500 transition-colors" title="Refresh"><RefreshCw className="w-3.5 h-3.5"/></button>
          <button onClick={() => openCatDrawer()} className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"><FolderPlus className="w-3.5 h-3.5"/> Add Category</button>
          <button onClick={() => openItemDrawer()} className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"><Plus className="w-3.5 h-3.5"/> Add Item</button>
        </div>
      </div>

      <Tabs
        tabs={[
          { id:"items",      label:`Menu Items (${totalItems})`,        content: itemsTab },
          { id:"categories", label:`Categories (${categories.length})`, content: categoriesTab },
        ]}
        defaultTab="items"
      />

      {/* ── ITEM DRAWER ─────────────────────────────────────────────────────── */}
      <Drawer
        isOpen={drawerOpen && drawerType === "item"}
        onClose={closeDrawer}
        title={editingItem ? `Edit — ${editingItem.name}` : "Add New Menu Item"}
      >
        {/* NO key prop — form uses controlled state, not defaultValue */}
        <form onSubmit={saveItem} className="space-y-3.5 text-xs">

          {/* Name */}
          <div>
            <label className={labelCls}>Item Name <span className="text-red-500">*</span></label>
            <input
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Cappuccino"
              className={inputCls}
              required
            />
          </div>

          {/* Category + Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Category <span className="text-red-500">*</span></label>
              <select value={itemCatId} onChange={(e) => setItemCatId(e.target.value)} className={inputCls} required>
                <option value="">Select category...</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Price (₹) <span className="text-red-500">*</span></label>
              <input
                type="number" step="0.01" min="0.01"
                value={itemPrice}
                onChange={(e) => setItemPrice(e.target.value)}
                placeholder="e.g. 180"
                className={inputCls}
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className={labelCls}>Description <span className="text-gray-400">(optional)</span></label>
            <textarea value={itemDesc} onChange={(e) => setItemDesc(e.target.value)} rows={2} placeholder="Brief description..." className={`${inputCls} resize-none`}/>
          </div>

          {/* ── Image upload ────────────────────────────────────────────── */}
          <div>
            <label className={labelCls}>
              Item Image <span className="text-gray-400">(optional · max 10MB · JPEG/PNG/WebP)</span>
            </label>

            {displayImage ? (
              /* Show preview / existing image */
              <div className="flex items-start gap-3 mb-2">
                <div className="relative">
                  <img
                    src={displayImage}
                    alt="preview"
                    className="w-24 h-24 object-cover rounded-sm border-2 border-amber-400 shadow-sm"
                    onError={(e) => { e.currentTarget.style.opacity = "0.3"; }}
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow transition-all"
                    title="Remove image"
                  >
                    <X className="w-2.5 h-2.5"/>
                  </button>
                </div>
                <div className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                  {selectedFile ? (
                    <span className="text-green-600 font-semibold">
                      ✓ New: {selectedFile.name}<br/>
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB — ready to upload
                    </span>
                  ) : (
                    <span className="text-amber-600">Current image<br/>(upload new to replace)</span>
                  )}
                  <br/>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-amber-600 hover:underline mt-1 inline-flex items-center gap-0.5"
                  >
                    <Upload className="w-3 h-3"/> Change image
                  </button>
                </div>
              </div>
            ) : (
              /* Upload placeholder */
              <div
                onClick={() => fileInputRef.current?.click()}
                className="mb-2 w-24 h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-sm flex flex-col items-center justify-center cursor-pointer hover:border-amber-400 hover:bg-amber-50/30 dark:hover:bg-amber-900/10 transition-all group"
              >
                <Upload className="w-5 h-5 text-gray-400 group-hover:text-amber-500 mb-1"/>
                <span className="text-[10px] text-gray-400 group-hover:text-amber-600 text-center px-1 leading-tight">Click to<br/>upload</span>
              </div>
            )}

            {/* Hidden file input — controlled via ref only */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {!displayImage && (
              <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[10px] text-amber-600 hover:underline flex items-center gap-1">
                <Upload className="w-3 h-3"/> Select image
              </button>
            )}
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button type="button" onClick={closeDrawer} className="px-3.5 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm flex items-center gap-1.5 disabled:opacity-60 transition-colors">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin"/>}
              {saving ? "Saving..." : editingItem ? "Update Item" : "Add Item"}
            </button>
          </div>
        </form>
      </Drawer>

      {/* ── CATEGORY DRAWER ─────────────────────────────────────────────────── */}
      <Drawer
        isOpen={drawerOpen && drawerType === "category"}
        onClose={closeDrawer}
        title={editingCat ? `Edit — ${editingCat.name}` : "Add New Category"}
      >
        <form onSubmit={saveCategory} className="space-y-4 text-xs">
          <div>
            <label className={labelCls}>Category Name <span className="text-red-500">*</span></label>
            <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="e.g. Cold Beverages" className={inputCls} required/>
          </div>
          <div>
            <label className={labelCls}>Description <span className="text-gray-400">(optional)</span></label>
            <input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Short description..." className={inputCls}/>
          </div>
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button type="button" onClick={closeDrawer} className="px-3.5 py-1.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
            <button type="submit" disabled={saving} className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm flex items-center gap-1.5 disabled:opacity-60 transition-colors">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin"/>}
              {saving ? "Saving..." : editingCat ? "Update Category" : "Create Category"}
            </button>
          </div>
        </form>
      </Drawer>

      {/* ── CONFIRM DELETE ─────────────────────────────────────────────────── */}
      <ConfirmDialog
        isOpen={confirm.open}
        title={confirm.type === "item" ? `Delete "${confirm.name}"?` : `Delete Category "${confirm.name}"?`}
        message={confirm.type === "item" ? "This menu item will be permanently removed." : "This category will be deactivated."}
        confirmLabel="Yes, Delete"
        onConfirm={confirm.type === "item" ? handleDeleteItem : handleDeleteCategory}
        onCancel={() => setConfirm({ open:false, id:null, type:"", name:"" })}
      />
    </div>
  );
}
