// src/app/admin/print/page.js
"use client";

import { useState } from "react";
import DataTable from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { Printer, Settings2, Trash2 } from "lucide-react";

const initialPrintQueue = [
  { id: "JOB-9102", type: "KOT", reference: "ORD-1205", time: "2 mins ago", status: "Pending" },
  { id: "JOB-9103", type: "Bill", reference: "BILL-522", time: "5 mins ago", status: "Pending" },
  { id: "JOB-9104", type: "KOT", reference: "ORD-1206", time: "10 mins ago", status: "Failed" },
];

export default function PrintPage() {
  const [queue, setQueue] = useState(initialPrintQueue);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handlePrint = (jobId) => {
    alert(`Printing job ${jobId}...`);
    setQueue(queue.filter(q => q.id !== jobId));
  };

  const columns = [
    { key: "id", label: "Job ID", render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">{v}</span> },
    { key: "type", label: "Type", render: (v) => <span className="uppercase text-[9px] font-semibold bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 px-2 py-0.5 rounded-sm">{v}</span> },
    { key: "reference", label: "Reference", render: (v) => <span className="text-xs">{v}</span> },
    { key: "time", label: "Time Added", render: (v) => <span className="text-xs text-gray-400">{v}</span> },
    { key: "status", label: "Status", render: (v) => <span className={`px-2 py-0.5 rounded-sm text-[9px] uppercase font-bold border ${v === "Pending" ? "bg-blue-50 text-blue-700 border-blue-200/50 dark:bg-blue-955/30 dark:text-blue-400 dark:border-blue-900/30" : "bg-red-50 text-red-700 border-red-200/50 dark:bg-red-955/30 dark:text-red-400 dark:border-red-900/30"}`}>{v}</span> },
  ];

  const actions = (job) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); handlePrint(job.id); }} className="p-1 hover:bg-amber-50 dark:hover:bg-amber-955/30 rounded-sm" title="Print Now"><Printer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" /></button>
      <button onClick={(e) => { e.stopPropagation(); setQueue(queue.filter(q => q.id !== job.id)); }} className="p-1 hover:bg-red-50 dark:hover:bg-red-955/30 rounded-sm" title="Cancel Job"><Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" /></button>
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Print Queue</h1>
        <button onClick={() => setDrawerOpen(true)} className="bg-gray-105 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-205 transition-colors px-2.5 py-1.5 rounded-sm text-xs flex items-center gap-1 border border-gray-250 dark:border-gray-700 shadow-sm font-semibold"><Settings2 className="w-3.5 h-3.5"/> Printer Settings</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden mb-6 shadow-sm">
        {queue.length > 0 ? (
          <DataTable columns={columns} data={queue} actions={actions} />
        ) : (
          <div className="p-6 text-center text-xs text-gray-500 dark:text-gray-400">
            No print jobs in the queue.
          </div>
        )}
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Printer Configuration">
        <form className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Thermal Printer IP / Name</label>
            <input defaultValue="192.168.1.100" className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" />
          </div>
          <div>
            <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Default Copies</label>
            <input type="number" defaultValue="1" className="w-full p-2 text-xs border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" />
          </div>
          <div className="flex items-center gap-2 py-1">
            <input type="checkbox" defaultChecked className="w-3.5 h-3.5 text-amber-600 rounded-sm border-gray-300 focus:ring-amber-550 focus:ring-offset-0 bg-white dark:bg-gray-700" id="autoprint" /> 
            <label htmlFor="autoprint" className="text-gray-700 dark:text-gray-300 font-medium select-none">Auto-print KOT on order placement</label>
          </div>
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end">
            <button type="button" onClick={() => setDrawerOpen(false)} className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1.5 rounded-sm font-semibold transition-colors shadow-sm">Save Changes</button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}