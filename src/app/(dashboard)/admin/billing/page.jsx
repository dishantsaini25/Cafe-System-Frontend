// src/app/admin/billing/page.js
"use client";

import { useState } from "react";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import PrintBill from "@/components/admin/PrintBill";
import { Printer, Receipt } from "lucide-react";

const mockBills = Array.from({ length: 20 }, (_, i) => ({
  id: `BILL-${500 + i}`,
  orderId: `ORD-${1000 + i}`,
  table: (i % 8) + 1,
  amount: Math.floor(Math.random() * 2000) + 300,
  tax: Math.floor(Math.random() * 200) + 50,
  total: 0,
  paymentMode: ["cash", "card", "upi"][i % 3],
  date: new Date(Date.now() - i * 86400000).toLocaleDateString(),
  items: [
    { name: "Cappuccino", qty: 2, price: 180 },
    { name: "Margherita Pizza", qty: 1, price: 350 }
  ]
}));

mockBills.forEach(b => b.total = b.amount + b.tax);

export default function BillingPage() {
  const [bills, setBills] = useState(mockBills);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBill, setSelectedBill] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const pageSize = 7;
  const totalPages = Math.ceil(bills.length / pageSize);
  const paginated = bills.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const viewBill = (bill) => {
    setSelectedBill(bill);
    setDrawerOpen(true);
  };

  const printBill = (bill) => {
    setSelectedBill(bill);
    setShowPrint(true);
  };

  const columns = [
    { key: "id", label: "Bill No", render: (v) => <span className="font-medium text-gray-900 dark:text-white">{v}</span> },
    { key: "orderId", label: "Order ID" },
    { key: "table", label: "Table", render: (v) => `T-${v}` },
    { key: "total", label: "Total", render: (v) => <span className="font-semibold text-gray-900 dark:text-white">₹{v}</span> },
    { key: "paymentMode", label: "Payment", render: (v) => <span className="uppercase text-[10px] bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full font-semibold">{v}</span> },
    { key: "date", label: "Date" },
  ];

  const actions = (bill) => (
    <>
      <button onClick={() => viewBill(bill)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Receipt className="w-4 h-4 text-blue-600 dark:text-blue-400" /></button>
      <button onClick={() => printBill(bill)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Printer className="w-4 h-4 text-gray-600 dark:text-gray-400" /></button>
    </>
  );

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Billing History</h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable columns={columns} data={paginated} actions={actions} onRowClick={(bill) => viewBill(bill)} />
        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Bill Summary">
        {selectedBill && (
          <div className="flex flex-col h-full">
            <div className="flex-1 bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700 shadow-inner">
              <div className="text-center mb-6 pb-4 border-b border-dashed border-gray-300 dark:border-gray-600">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">CAFE SYSTEM</h3>
                <p className="text-xs text-gray-500">Bill No: {selectedBill.id}</p>
                <p className="text-xs text-gray-500">Date: {selectedBill.date}</p>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-xs font-semibold text-gray-500 dark:text-gray-400 pb-2 border-b border-gray-200 dark:border-gray-700">
                  <span>Item</span>
                  <div className="flex gap-4">
                    <span>Qty</span>
                    <span>Price</span>
                  </div>
                </div>
                {selectedBill.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm text-gray-800 dark:text-gray-200">
                    <span>{item.name}</span>
                    <div className="flex gap-4 text-right">
                      <span className="w-6 text-gray-500">x{item.qty}</span>
                      <span className="w-12">₹{item.price * item.qty}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-gray-300 dark:border-gray-600 pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span>₹{selectedBill.amount}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>GST (Tax)</span>
                  <span>₹{selectedBill.tax}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
                  <span>Grand Total</span>
                  <span>₹{selectedBill.total}</span>
                </div>
              </div>
              
              <div className="mt-8 text-center text-xs text-gray-500 uppercase tracking-widest font-semibold bg-gray-200 dark:bg-gray-800 py-2 rounded">
                Payment: {selectedBill.paymentMode}
              </div>
            </div>
            
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDrawerOpen(false)} className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">Close</button>
              <button onClick={() => printBill(selectedBill)} className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 shadow-sm transition-colors"><Printer className="w-4 h-4"/> Print Receipt</button>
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