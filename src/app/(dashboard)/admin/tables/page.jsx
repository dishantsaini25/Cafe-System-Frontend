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
  const [drawerType, setDrawerType] = useState("table"); // "table" | "add_qr"

  const regenerateQR = () => {
    alert("QR regenerated (demo)");
  };

  const openDrawer = (table = null, editMode = false, type = "table") => {
    setSelectedTable(table);
    setIsEditing(editMode || !table); // If no table, we are adding new
    setDrawerType(type);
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

  const handleAddQr = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const tableId = Number(formData.get("tableId"));
    const table = tables.find(t => t.id === tableId);
    if (table) {
      alert(`QR Code successfully generated and linked for Table ${table.number}!`);
    }
    setDrawerOpen(false);
  };

  const columns = [
    { key: "number", label: "Table No", render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">Table {v}</span> },
    { key: "capacity", label: "Capacity", render: (v) => `${v} Persons` },
    { key: "area", label: "Area" },
    { key: "status", label: "Status", render: (v) => <span className={`px-2 py-0.5 rounded-sm text-[9px] uppercase font-bold border ${v === "Free" ? "bg-green-50 text-green-700 border-green-200/50 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900/30" : "bg-red-50 text-red-700 border-red-200/50 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/30"}`}>{v}</span> },
  ];
  
  const actions = (table) => (
    <>
      <button onClick={(e) => { e.stopPropagation(); openDrawer(table, true); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="Edit Table"><Edit className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /></button>
    </>
  );

  const tableListContent = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
      <DataTable columns={columns} data={tables} actions={actions} onRowClick={(table) => openDrawer(table, false)} />
    </div>
  );

  const qrGridContent = (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {tables.map(table => (
        <div key={table.id} onClick={() => openDrawer(table, false, "table")} className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 p-3 flex flex-col items-center cursor-pointer hover:border-amber-500/50 dark:hover:border-amber-500/50 transition-all shadow-sm group">
          <h3 className="font-bold text-xs text-gray-900 dark:text-white mb-1.5">Table {table.number}</h3>
          <div className="bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-sm mb-2 border border-gray-100 dark:border-gray-800 group-hover:scale-102 transition-transform">
            <QrCode className="w-16 h-16 text-gray-700 dark:text-gray-300" />
          </div>
          <button onClick={(e) => { e.stopPropagation(); alert(`Printing Table ${table.number} QR...`); }} className="text-[10px] bg-amber-600 hover:bg-amber-700 text-white px-2 py-1 rounded-sm flex items-center gap-1 transition-colors w-full justify-center font-semibold">
            <Printer className="w-3 h-3" /> Print QR
          </button>
        </div>
      ))}
    </div>
  );

  const tabs = [
    { id: "tables", label: "Table List", content: tableListContent },
    { id: "qrs", label: "QR Codes & Scans", content: qrGridContent },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Tables & QR Codes</h1>
        <div className="flex gap-2">
          <button onClick={() => openDrawer(null, true, "add_qr")} className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 transition-all"><QrCode className="w-3.5 h-3.5"/> Link QR</button>
          <button onClick={() => openDrawer(null, true, "table")} className="bg-amber-600 hover:bg-amber-700 transition-colors text-white px-2.5 py-1.5 rounded-sm text-xs flex items-center gap-1 shadow-sm font-semibold"><Plus className="w-3.5 h-3.5"/> New Table</button>
        </div>
      </div>

      <div className="mt-1">
        <Tabs tabs={tabs} defaultTab="tables" />
      </div>

      <Drawer 
        isOpen={drawerOpen} 
        onClose={() => setDrawerOpen(false)} 
        title={drawerType === "add_qr" ? "Link New QR Code" : (!selectedTable ? "Add New Table" : isEditing ? "Edit Table Details" : "Table Details & QR")}
      >
        {drawerType === "add_qr" ? (
          <form onSubmit={handleAddQr} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Select Table (Fetched)</label>
              <select name="tableId" className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" required>
                {tables.map(t => (
                  <option key={t.id} value={t.id}>Table {t.number} ({t.area} - Cap: {t.capacity})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Scan / Enter Unique QR Code ID</label>
              <input placeholder="e.g. QR-TBL-001" className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" required />
            </div>
            <div className="pt-3.5 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-3.5 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
              <button type="submit" className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm">Link QR Code</button>
            </div>
          </form>
        ) : isEditing ? (
          <form onSubmit={saveTable} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Table Number</label>
                <input name="number" type="number" defaultValue={selectedTable?.number} className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
              </div>
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Capacity (Persons)</label>
                <input name="capacity" type="number" defaultValue={selectedTable?.capacity} className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
              </div>
            </div>
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Area</label>
              <select name="area" defaultValue={selectedTable?.area} className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all">
                <option value="Indoor">Indoor</option>
                <option value="Outdoor">Outdoor</option>
                <option value="Window">Window</option>
              </select>
            </div>
            <div className="pt-3.5 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)} className="px-3.5 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
              <button type="submit" className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm">Save Table</button>
            </div>
          </form>
        ) : (
          selectedTable && (
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900/60 p-3 rounded-sm border border-gray-200 dark:border-gray-800">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">Table {selectedTable.number}</h3>
                  <p className="text-gray-500 dark:text-gray-400 mt-0.5">{selectedTable.area} • {selectedTable.capacity} Persons</p>
                </div>
                <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-bold border ${selectedTable.status === "Free" ? "bg-green-50 text-green-700 border-green-200/50 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900/30" : "bg-red-50 text-red-700 border-red-200/50 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/30"}`}>{selectedTable.status}</span>
              </div>
              
              <div className="text-center bg-white dark:bg-gray-800 p-4 rounded-sm border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col items-center">
                <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-3">Linked QR Code</h4>
                <div className="bg-white p-2 rounded-sm border border-gray-200/60 shadow-sm">
                  <div className="bg-gray-50 h-36 w-36 flex flex-col items-center justify-center text-gray-400">
                    <QrCode className="w-12 h-12 mb-1.5 text-gray-800" />
                    <span className="text-[9px] text-gray-500 font-mono">TABLE-{selectedTable.number}-QR</span>
                  </div>
                </div>
                <div className="mt-4 flex gap-2.5 w-full">
                  <button onClick={regenerateQR} className="flex-1 flex items-center justify-center gap-1.5 bg-gray-50 hover:bg-gray-150 dark:bg-gray-750 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-sm font-semibold transition-colors border border-gray-200 dark:border-gray-600">
                    <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                  </button>
                  <button onClick={() => alert("Downloading PDF QR...")} className="flex-1 bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm font-semibold shadow-sm transition-colors">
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