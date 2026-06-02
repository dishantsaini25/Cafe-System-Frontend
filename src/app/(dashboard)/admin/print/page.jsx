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
    { key: "id", label: "Job ID", render: (v) => <span className="font-medium text-gray-900 dark:text-white">{v}</span> },
    { key: "type", label: "Type", render: (v) => <span className="uppercase text-[10px] font-semibold bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">{v}</span> },
    { key: "reference", label: "Reference" },
    { key: "time", label: "Time Added" },
    { key: "status", label: "Status", render: (v) => <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-semibold ${v === "Pending" ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500"}`}>{v}</span> },
  ];

  const actions = (job) => (
    <>
      <button onClick={() => handlePrint(job.id)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Print Now"><Printer className="w-4 h-4 text-amber-600 dark:text-amber-500" /></button>
      <button onClick={() => setQueue(queue.filter(q => q.id !== job.id))} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Cancel Job"><Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" /></button>
    </>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Print Queue</h1>
        <button onClick={() => setDrawerOpen(true)} className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 border border-gray-300 dark:border-gray-600 shadow-sm"><Settings2 className="w-4 h-4"/> Printer Settings</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mb-6">
        {queue.length > 0 ? (
          <DataTable columns={columns} data={queue} actions={actions} />
        ) : (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400 text-sm">
            No print jobs in the queue.
          </div>
        )}
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Printer Configuration">
        <form className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Thermal Printer IP / Name</label>
            <input defaultValue="192.168.1.100" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Default Copies</label>
            <input type="number" defaultValue="1" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" />
          </div>
          <div className="flex items-center gap-3 py-2">
            <input type="checkbox" defaultChecked className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" /> 
            <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">Auto-print KOT on order placement</span>
          </div>
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
            <button type="button" onClick={() => setDrawerOpen(false)} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">Save Changes</button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}