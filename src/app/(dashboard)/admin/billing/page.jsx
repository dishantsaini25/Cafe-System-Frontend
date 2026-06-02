// src/app/admin/billing/page.js
"use client";

import { useState } from "react";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import PrintBill from "@/components/admin/PrintBill";
import { Printer, Receipt, CalendarRange } from "lucide-react";

// Setup helper dates for filters
const DAY_MS = 86400000;
const mockBills = Array.from({ length: 30 }, (_, i) => {
  const timestamp = Date.now() - i * 1.5 * DAY_MS; // spreads bills over the last 45 days
  const dateObj = new Date(timestamp);
  return {
    id: `BILL-${500 + i}`,
    orderId: `ORD-${1000 + i}`,
    table: (i % 8) + 1,
    amount: Math.floor(Math.random() * 2000) + 300,
    tax: Math.floor(Math.random() * 200) + 50,
    total: 0,
    paymentMode: ["cash", "card", "upi"][i % 3],
    date: dateObj.toLocaleDateString(),
    timestamp,
    items: [
      { name: "Cappuccino", qty: 2, price: 180 },
      { name: "Margherita Pizza", qty: 1, price: 350 }
    ]
  };
});

mockBills.forEach(b => b.total = b.amount + b.tax);

export default function BillingPage() {
  const [bills, setBills] = useState(mockBills);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBill, setSelectedBill] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [timeFilter, setTimeFilter] = useState("all"); // "day" | "weekly" | "monthly" | "all"
  
  const pageSize = 7;

  // Filter logic
  const getFilteredBills = () => {
    const now = Date.now();
    return bills.filter(bill => {
      if (timeFilter === "day") {
        return now - bill.timestamp <= DAY_MS;
      }
      if (timeFilter === "weekly") {
        return now - bill.timestamp <= DAY_MS * 7;
      }
      if (timeFilter === "monthly") {
        return now - bill.timestamp <= DAY_MS * 30;
      }
      return true;
    });
  };

  const filteredBills = getFilteredBills();
  const totalPages = Math.ceil(filteredBills.length / pageSize) || 1;
  const paginated = filteredBills.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const viewBill = (bill) => {
    setSelectedBill(bill);
    setDrawerOpen(true);
  };

  const printBill = (bill) => {
    setSelectedBill(bill);
    setShowPrint(true);
  };

  const columns = [
    { key: "id", label: "Bill No", render: (v) => <span className="font-semibold text-xs text-gray-900 dark:text-white">{v}</span> },
    { key: "orderId", label: "Order ID", render: (v) => <span className="text-xs text-gray-500">{v}</span> },
    { key: "table", label: "Table", render: (v) => <span className="text-xs">T-{v}</span> },
    { key: "total", label: "Total", render: (v) => <span className="font-bold text-xs text-gray-900 dark:text-white">₹{v}</span> },
    { key: "paymentMode", label: "Payment", render: (v) => <span className="uppercase text-[9px] bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-750 px-1.5 py-0.5 rounded-sm font-semibold">{v}</span> },
    { key: "date", label: "Date", render: (v) => <span className="text-xs text-gray-500">{v}</span> },
  ];

  const actions = (bill) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); viewBill(bill); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="View Bill"><Receipt className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /></button>
      <button onClick={(e) => { e.stopPropagation(); printBill(bill); }} className="p-1 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-sm" title="Print Bill"><Printer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" /></button>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Billing History</h1>
        
        {/* Day, Weekly, Monthly system */}
        <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800/80 p-0.5 rounded-sm border border-gray-250/20">
          <button onClick={() => { setTimeFilter("all"); setCurrentPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${timeFilter === "all" ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>All</button>
          <button onClick={() => { setTimeFilter("day"); setCurrentPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${timeFilter === "day" ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>Today</button>
          <button onClick={() => { setTimeFilter("weekly"); setCurrentPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${timeFilter === "weekly" ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>Weekly</button>
          <button onClick={() => { setTimeFilter("monthly"); setCurrentPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${timeFilter === "monthly" ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>Monthly</button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {filteredBills.length > 0 ? (
          <DataTable columns={columns} data={paginated} actions={actions} onRowClick={(bill) => viewBill(bill)} />
        ) : (
          <div className="p-8 text-center text-xs text-gray-500 dark:text-gray-400">No bills found in this period.</div>
        )}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Bill Summary">
        {selectedBill && (
          <div className="flex flex-col h-full text-xs">
            <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-4 rounded-sm border border-gray-200 dark:border-gray-800 shadow-inner">
              <div className="text-center mb-4 pb-3 border-b border-dashed border-gray-300 dark:border-gray-700">
                <h3 className="font-bold text-base text-gray-900 dark:text-white">CAFE SYSTEM</h3>
                <p className="text-[10px] text-gray-500 mt-0.5">Bill No: {selectedBill.id}</p>
                <p className="text-[10px] text-gray-500">Date: {selectedBill.date}</p>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between font-bold text-gray-500 dark:text-gray-400 pb-1.5 border-b border-gray-100 dark:border-gray-800">
                  <span>Item</span>
                  <div className="flex gap-4">
                    <span>Qty</span>
                    <span>Price</span>
                  </div>
                </div>
                {selectedBill.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-gray-800 dark:text-gray-200">
                    <span>{item.name}</span>
                    <div className="flex gap-4 text-right">
                      <span className="w-6 text-gray-500">x{item.qty}</span>
                      <span className="w-12">₹{item.price * item.qty}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-gray-300 dark:border-gray-700 pt-3 space-y-1.5">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span>₹{selectedBill.amount}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>GST (Tax)</span>
                  <span>₹{selectedBill.tax}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-1.5 border-t border-gray-200 dark:border-gray-700">
                  <span>Grand Total</span>
                  <span>₹{selectedBill.total}</span>
                </div>
              </div>
              
              <div className="mt-6 text-center font-bold uppercase tracking-wider bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-1.5 rounded-sm">
                Payment: {selectedBill.paymentMode}
              </div>
            </div>
            
            <div className="mt-4 flex gap-2">
              <button onClick={() => setDrawerOpen(false)} className="flex-1 px-3 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Close</button>
              <button onClick={() => printBill(selectedBill)} className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-1.5 rounded-sm font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors"><Printer className="w-3.5 h-3.5"/> Print Receipt</button>
            </div>
          </div>
        )}
      </Drawer>

      {showPrint && selectedBill && (
        <PrintBill bill={selectedBill} onClose={() => setShowPrint(false)} />
      )}
    </div>
  );
}