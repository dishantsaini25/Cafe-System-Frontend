// src/app/admin/menu/page.js
"use client";

import { useState } from "react";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import Tabs from "@/components/ui/Tabs";
import { Edit, Trash2, Plus, FolderPlus, Utensils } from "lucide-react";

const initialCategories = ["Coffee", "Main", "Salad", "Desserts"];

const mockItems = [
  { id: 1, name: "Cappuccino", category: "Coffee", categoryInfo: "Hot beverages", price: 180, available: true },
  { id: 2, name: "Latte", category: "Coffee", categoryInfo: "Hot beverages", price: 190, available: true },
  { id: 3, name: "Margherita Pizza", category: "Main", categoryInfo: "Wood-fired", price: 350, available: true },
  { id: 4, name: "Caesar Salad", category: "Salad", categoryInfo: "Fresh greens", price: 220, available: false },
];

export default function MenuPage() {
  const [items, setItems] = useState(mockItems);
  const [categories, setCategories] = useState(initialCategories);
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState("item"); // "item" | "category"
  const [editingItem, setEditingItem] = useState(null);
  
  const pageSize = 5;
  const totalPages = Math.ceil(items.length / pageSize);
  const paginated = items.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openItemDrawer = (item = null) => {
    setEditingItem(item);
    setDrawerType("item");
    setDrawerOpen(true);
  };

  const openCategoryDrawer = () => {
    setDrawerType("category");
    setDrawerOpen(true);
  };

  const saveItem = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newItem = {
      id: editingItem?.id || Date.now(),
      name: formData.get("name"),
      category: formData.get("category"),
      categoryInfo: formData.get("categoryInfo"),
      price: Number(formData.get("price")),
      available: true,
    };
    if (editingItem) {
      setItems(items.map(i => i.id === editingItem.id ? newItem : i));
    } else {
      setItems([newItem, ...items]);
    }
    setDrawerOpen(false);
  };

  const addCategory = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newCategoryName = formData.get("categoryName").trim();
    if (newCategoryName && !categories.includes(newCategoryName)) {
      setCategories([...categories, newCategoryName]);
    }
    setDrawerOpen(false);
  };

  const deleteItem = (id) => {
    if (confirm("Delete item?")) setItems(items.filter(i => i.id !== id));
  };

  const columns = [
    { key: "name", label: "Item", render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">{v}</span> },
    { key: "category", label: "Category", render: (v) => <span className="text-[11px] text-gray-600 dark:text-gray-400">{v}</span> },
    { key: "categoryInfo", label: "Category Info", render: (v) => <span className="text-[11px] text-gray-400">{v}</span> },
    { key: "price", label: "Price", render: (v) => <span className="font-medium text-xs">₹{v}</span> },
    { key: "available", label: "Status", render: (v) => <span className={`px-2 py-0.5 rounded-sm text-[9px] uppercase font-bold border ${v ? 'bg-green-50 text-green-700 border-green-200/50 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900/30' : 'bg-red-50 text-red-700 border-red-200/50 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/30'}`}>{v ? "Active" : "Inactive"}</span> },
  ];
  
  const actions = (item) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); openItemDrawer(item); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="Edit Item"><Edit className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /></button>
      <button onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }} className="p-1 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-sm" title="Delete Item"><Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" /></button>
    </div>
  );

  const menuItemsTab = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
      <DataTable columns={columns} data={paginated} actions={actions} onRowClick={(item) => openItemDrawer(item)} />
      <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </div>
    </div>
  );

  const categoriesTab = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden p-4 shadow-sm text-xs">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-gray-800 dark:text-white">Active Categories</h3>
        <button onClick={openCategoryDrawer} className="bg-amber-600 hover:bg-amber-700 text-white px-2 py-1 rounded-sm text-[11px] font-semibold flex items-center gap-1 shadow-sm"><FolderPlus className="w-3 h-3"/> Add Category</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {categories.map((cat, idx) => (
          <div key={idx} className="p-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-sm flex items-center justify-between">
            <span className="font-semibold text-gray-700 dark:text-gray-300">{cat}</span>
            <span className="text-[10px] text-gray-400">({items.filter(i => i.category === cat).length} items)</span>
          </div>
        ))}
      </div>
    </div>
  );

  const tabs = [
    { id: "items", label: "Menu Items", content: menuItemsTab },
    { id: "categories", label: "Categories", content: categoriesTab }
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Menu Management</h1>
        <div className="flex gap-2">
          <button onClick={openCategoryDrawer} className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 transition-all"><FolderPlus className="w-3.5 h-3.5"/> Add Category</button>
          <button onClick={() => openItemDrawer()} className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 shadow-sm transition-all"><Plus className="w-3.5 h-3.5"/> Add Item</button>
        </div>
      </div>

      <div className="mt-1">
        <Tabs tabs={tabs} defaultTab="items" />
      </div>

      <Drawer 
        isOpen={drawerOpen} 
        onClose={() => setDrawerOpen(false)} 
        title={drawerType === "item" ? (editingItem ? "Edit Item Details" : "Add New Item") : "Add New Category"}
      >
        {drawerType === "item" ? (
          <form onSubmit={saveItem} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Item Name</label>
              <input name="name" defaultValue={editingItem?.name} placeholder="e.g. Cappuccino" className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                <select name="category" defaultValue={editingItem?.category || categories[0]} className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required>
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Price (₹)</label>
                <input name="price" type="number" defaultValue={editingItem?.price} placeholder="e.g. 180" className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
              </div>
            </div>
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Category Info (Description)</label>
              <textarea name="categoryInfo" defaultValue={editingItem?.categoryInfo} placeholder="e.g. Hot beverages, contains dairy..." rows={3} className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all"></textarea>
            </div>
            
            <div className="pt-3.5 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-3.5 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
              <button type="submit" className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm">Save Item</button>
            </div>
          </form>
        ) : (
          <form onSubmit={addCategory} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">New Category Name</label>
              <input name="categoryName" placeholder="e.g. Desserts, Beverages" className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
            </div>
            
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-3.5 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
              <button type="submit" className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm">Create Category</button>
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
}