// src/app/admin/menu/page.js
"use client";

import { useState } from "react";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import { Edit, Trash2, Plus } from "lucide-react";

const mockItems = [
  { id: 1, name: "Cappuccino", category: "Coffee", categoryInfo: "Hot beverages", price: 180, available: true },
  { id: 2, name: "Latte", category: "Coffee", categoryInfo: "Hot beverages", price: 190, available: true },
  { id: 3, name: "Margherita Pizza", category: "Main", categoryInfo: "Wood-fired", price: 350, available: true },
  { id: 4, name: "Caesar Salad", category: "Salad", categoryInfo: "Fresh greens", price: 220, available: false },
];

export default function MenuPage() {
  const [items, setItems] = useState(mockItems);
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const pageSize = 5;
  const totalPages = Math.ceil(items.length / pageSize);
  const paginated = items.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openDrawer = (item = null) => {
    setEditingItem(item);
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

  const deleteItem = (id) => {
    if (confirm("Delete item?")) setItems(items.filter(i => i.id !== id));
  };

  const columns = [
    { key: "name", label: "Item" },
    { key: "category", label: "Category" },
    { key: "categoryInfo", label: "Category Info" },
    { key: "price", label: "Price", render: (v) => `₹${v}` },
    { key: "available", label: "Status", render: (v) => <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-semibold ${v ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500'}`}>{v ? "Active" : "Inactive"}</span> },
  ];
  
  const actions = (item) => (
    <>
      <button onClick={() => openDrawer(item)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" /></button>
      <button onClick={() => deleteItem(item.id)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" /></button>
    </>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Menu Management</h1>
        <button onClick={() => openDrawer()} className="bg-amber-600 hover:bg-amber-700 transition-colors text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 shadow-sm"><Plus className="w-4 h-4"/> Add Item</button>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable columns={columns} data={paginated} actions={actions} onRowClick={(item) => openDrawer(item)} />
        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50"><Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} /></div>
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title={editingItem ? "Edit Item Details" : "Add New Item"}>
        <form onSubmit={saveItem} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Item Name</label>
            <input name="name" defaultValue={editingItem?.name} placeholder="e.g. Cappuccino" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <input name="category" defaultValue={editingItem?.category} placeholder="e.g. Coffee" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Price (₹)</label>
              <input name="price" type="number" defaultValue={editingItem?.price} placeholder="e.g. 180" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Category Info (Description)</label>
            <textarea name="categoryInfo" defaultValue={editingItem?.categoryInfo} placeholder="e.g. Hot beverages, contains dairy..." rows={3} className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all"></textarea>
          </div>
          
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm">Save Changes</button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}