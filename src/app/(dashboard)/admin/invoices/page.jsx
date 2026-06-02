// src/app/admin/invoices/page.js
"use client";

import { useState } from "react";
import DataTable from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import { Download, Receipt } from "lucide-react";

const DAY_MS = 86400000;
const mockInvoices = Array.from({ length: 25 }, (_, i) => {
  const timestamp = Date.now() - i * 1.8 * DAY_MS; // Spreads over last 45 days
  const dateObj = new Date(timestamp);
  const subtotal = Math.floor(Math.random() * 2000) + 500;
  const gst = Math.floor(subtotal * 0.05); // 5% GST
  return {
    id: `INV-${2000 + i}`,
    billId: `BILL-${500 + i}`,
    date: dateObj.toLocaleDateString(),
    timestamp,
    subtotal: subtotal,
    gst: gst,
    amount: subtotal + gst,
    items: [
      { name: "Pasta Alfredo", qty: 1, price: 250 },
      { name: "Cold Coffee", qty: 2, price: 150 },
      { name: "Brownie", qty: 1, price: 100 }
    ]
  };
});

export default function InvoicesPage() {
  const [page, setPage] = useState(1);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [timeFilter, setTimeFilter] = useState("all"); // "day" | "weekly" | "monthly" | "all"
  
  const pageSize = 6;

  const getFilteredInvoices = () => {
    const now = Date.now();
    return mockInvoices.filter(inv => {
      if (timeFilter === "day") {
        return now - inv.timestamp <= DAY_MS;
      }
      if (timeFilter === "weekly") {
        return now - inv.timestamp <= DAY_MS * 7;
      }
      if (timeFilter === "monthly") {
        return now - inv.timestamp <= DAY_MS * 30;
      }
      return true;
    });
  };

  const filteredInvoices = getFilteredInvoices();
  const total = Math.ceil(filteredInvoices.length / pageSize) || 1;
  const paginated = filteredInvoices.slice((page-1)*pageSize, page*pageSize);

  const viewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setDrawerOpen(true);
  };

  const columns = [
    { key: "id", label: "Invoice No", render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">{v}</span> },
    { key: "billId", label: "Bill ID", render: (v) => <span className="text-xs text-gray-500">{v}</span> },
    { key: "date", label: "Date", render: (v) => <span className="text-xs text-gray-500">{v}</span> },
    { key: "amount", label: "Amount", render: v => <span className="font-bold text-xs text-gray-900 dark:text-white">₹{v}</span> },
  ];
  
  const actions = (invoice) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); viewInvoice(invoice); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="View Invoice"><Receipt className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /></button>
      <button onClick={(e) => { e.stopPropagation(); alert(`Downloading invoice ${invoice.id}...`); }} className="p-1 hover:bg-amber-50 dark:hover:bg-amber-955/30 rounded-sm" title="Download"><Download className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" /></button>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Invoices</h1>
        
        {/* Day, Weekly, Monthly system */}
        <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800/80 p-0.5 rounded-sm border border-gray-250/20">
          <button onClick={() => { setTimeFilter("all"); setPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${timeFilter === "all" ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>All</button>
          <button onClick={() => { setTimeFilter("day"); setPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${timeFilter === "day" ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>Today</button>
          <button onClick={() => { setTimeFilter("weekly"); setPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${timeFilter === "weekly" ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>Weekly</button>
          <button onClick={() => { setTimeFilter("monthly"); setPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${timeFilter === "monthly" ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>Monthly</button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {filteredInvoices.length > 0 ? (
          <DataTable columns={columns} data={paginated} actions={actions} onRowClick={(invoice) => viewInvoice(invoice)} />
        ) : (
          <div className="p-8 text-center text-xs text-gray-500 dark:text-gray-400">No invoices found in this period.</div>
        )}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={page} totalPages={total} onPageChange={setPage} />
        </div>
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Thermal Print Preview">
        {selectedInvoice && (
          <div className="flex flex-col items-center">
            {/* Thermal Receipt Paper Style */}
            <div className="bg-white text-black w-[300px] sm:w-[350px] p-6 shadow-md border border-gray-200 font-mono text-xs leading-tight relative overflow-hidden" style={{ backgroundImage: 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)', backgroundSize: '10px 10px', backgroundPosition: 'top -5px left' }}>
              <div className="text-center mb-4">
                <h2 className="text-base font-bold mb-1 tracking-wider">CAFE SYSTEM</h2>
                <p className="text-[10px]">123 Cafe Street, Food City</p>
                <p className="text-[10px]">GSTIN: 22AAAAA0000A1Z5</p>
                <p className="text-[10px]">Ph: +91 9876543210</p>
              </div>

              <div className="border-t border-b border-black py-2 mb-4 text-[10px]">
                <div className="flex justify-between"><span>Inv: {selectedInvoice.id}</span><span>Date: {selectedInvoice.date}</span></div>
                <div className="flex justify-between"><span>Bill: {selectedInvoice.billId}</span></div>
              </div>

              <table className="w-full text-[10px] mb-4">
                <thead>
                  <tr className="border-b border-black">
                    <th className="text-left font-normal pb-1 w-[50%]">Item</th>
                    <th className="text-center font-normal pb-1 w-[20%]">Qty</th>
                    <th className="text-right font-normal pb-1 w-[30%]">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="pt-1">{item.name}</td>
                      <td className="text-center pt-1">{item.qty}</td>
                      <td className="text-right pt-1">{item.price * item.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-black pt-2 mb-6 text-[10px] space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{selectedInvoice.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>CGST (2.5%)</span>
                  <span>{(selectedInvoice.gst / 2).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SGST (2.5%)</span>
                  <span>{(selectedInvoice.gst / 2).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-xs pt-1 border-t border-black mt-1">
                  <span>TOTAL AMOUNT</span>
                  <span>{selectedInvoice.amount.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center text-[10px]">
                <p>*** THANK YOU FOR VISITING ***</p>
                <p>Please Come Again!</p>
              </div>
              
              {/* Jagged bottom edge effect */}
              <div className="absolute bottom-0 left-0 right-0 h-2 bg-gray-50 dark:bg-gray-900" style={{ clipPath: 'polygon(0% 100%, 5% 0%, 10% 100%, 15% 0%, 20% 100%, 25% 0%, 30% 100%, 35% 0%, 40% 100%, 45% 0%, 50% 100%, 55% 0%, 60% 100%, 65% 0%, 70% 100%, 75% 0%, 80% 100%, 85% 0%, 90% 100%, 95% 0%, 100% 100%)' }}></div>
            </div>

            <div className="w-full mt-4 flex gap-2">
              <button onClick={() => alert("Downloading PDF Invoice...")} className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-1.5 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors"><Download className="w-3.5 h-3.5"/> Download PDF</button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}