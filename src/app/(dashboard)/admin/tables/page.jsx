// src/app/admin/tables/page.js
"use client";

import { useState } from "react";
import Drawer from "@/components/ui/Drawer";
import DataTable from "@/components/ui/DataTable";
import Tabs from "@/components/ui/Tabs";
import { QrCode, RefreshCw, Plus, Edit, Trash2, Printer } from "lucide-react";

const mockTables = [
  { id: 1, number: 1, capacity: 4, area: "Indoor", status: "Free", qr: "/qr/1" },
  { id: 2, number: 2, capacity: 2, area: "Window", status: "Occupied", qr: "/qr/2" },
  { id: 3, number: 3, capacity: 6, area: "Outdoor", status: "Free", qr: "/qr/3" },
];

export default function TablesPage() {
  const [tables, setTables] = useState(mockTables);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const regenerateQR = () => {
    alert("QR regenerated (demo)");
  };

  const openDrawer = (table = null, editMode = false) => {
    setSelectedTable(table);
    setIsEditing(editMode || !table); // If no table, we are adding new (editMode=true)
    setDrawerOpen(true);
  };

  const saveTable = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newTable = {
      id: selectedTable?.id || Date.now(),
      number: Number(formData.get("number")),
      capacity: Number(formData.get("capacity")),
      area: formData.get("area"),
      status: selectedTable?.status || "Free",
      qr: `/qr/${Date.now()}`
    };
    if (selectedTable && selectedTable.id) {
      setTables(tables.map(t => t.id === selectedTable.id ? newTable : t));
    } else {
      setTables([...tables, newTable]);
    }
    setDrawerOpen(false);
  };

  const columns = [
    { key: "number", label: "Table No", render: (v) => <span className="font-medium text-gray-900 dark:text-white">Table {v}</span> },
    { key: "capacity", label: "Capacity", render: (v) => `${v} Persons` },
    { key: "area", label: "Area" },
    { key: "status", label: "Status", render: (v) => <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-semibold ${v === "Free" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500"}`}>{v}</span> },
  ];
  
  const actions = (table) => (
    <>
      <button onClick={(e) => { e.stopPropagation(); openDrawer(table, true); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="Edit Table"><Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" /></button>
    </>
  );

  const tableListContent = (
    <div className="bg-white dark:bg-gray-800 rounded-sm shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <DataTable columns={columns} data={tables} actions={actions} onRowClick={(table) => openDrawer(table, false)} />
    </div>
  );

  const qrGridContent = (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {tables.map(table => (
        <div key={table.id} className="bg-white dark:bg-gray-800 rounded-sm shadow-sm border border-gray-100 dark:border-gray-700 p-4 flex flex-col items-center">
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">Table {table.number}</h3>
          <div className="bg-gray-100 dark:bg-gray-900 p-2 rounded-sm mb-3">
            <QrCode className="w-20 h-20 text-gray-400" />
          </div>
          <button className="text-xs bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm flex items-center gap-1 transition-colors w-full justify-center">
            <Printer className="w-3 h-3" /> Print QR
          </button>
        </div>
      ))}
    </div>
  );

  const tabs = [
    { id: "tables", label: "Table List", content: tableListContent },
    { id: "qrs", label: "QR Codes", content: qrGridContent },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Tables Management</h1>
        <button onClick={() => openDrawer()} className="bg-amber-600 hover:bg-amber-700 transition-colors text-white px-3 py-1.5 rounded-sm text-sm flex items-center gap-1 shadow-sm"><Plus className="w-4 h-4"/> New Table</button>
      </div>

      <Tabs tabs={tabs} defaultTab="tables" />

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title={!selectedTable ? "Add New Table" : isEditing ? "Edit Table Details" : "Table Details & QR"}>
        {isEditing ? (
          <form onSubmit={saveTable} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Table Number</label>
                <input name="number" type="number" defaultValue={selectedTable?.number} className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Capacity (Persons)</label>
                <input name="capacity" type="number" defaultValue={selectedTable?.capacity} className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Area</label>
              <select name="area" defaultValue={selectedTable?.area} className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all">
                <option value="Indoor">Indoor</option>
                <option value="Outdoor">Outdoor</option>
                <option value="Window">Window</option>
              </select>
            </div>
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
              <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm">Save</button>
            </div>
          </form>
        ) : (
          selectedTable && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-4 rounded-sm border border-gray-200 dark:border-gray-700">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Table {selectedTable.number}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{selectedTable.area} • {selectedTable.capacity} Persons</p>
                </div>
                <span className={`px-3 py-1 rounded-sm text-xs uppercase font-bold ${selectedTable.status === "Free" ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-500" : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-500"}`}>{selectedTable.status}</span>
              </div>
              
              <div className="text-center bg-white dark:bg-gray-800 p-6 rounded-sm border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col items-center">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Table QR Code</h4>
                <div className="bg-white p-2 rounded-sm shadow-inner border border-gray-200">
                  <div className="bg-gray-100 h-48 w-48 flex flex-col items-center justify-center text-gray-400">
                    <QrCode className="w-16 h-16 mb-2" />
                    <span className="text-xs">QR Preview</span>
                  </div>
                </div>
                <div className="mt-6 flex gap-3 w-full">
                  <button onClick={regenerateQR} className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-sm text-sm transition-colors border border-gray-200 dark:border-gray-600">
                    <RefreshCw className="w-4 h-4" /> Regenerate
                  </button>
                  <button className="flex-1 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-sm text-sm font-medium shadow-sm transition-colors">
                    Download PDF
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </Drawer>
    </div>
  );
}