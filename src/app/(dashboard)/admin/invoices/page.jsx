// src/app/admin/invoices/page.js
"use client";

import { useState } from "react";
import DataTable from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import { Download, Receipt } from "lucide-react";

const invoices = Array.from({ length: 15 }, (_, i) => {
  const subtotal = Math.floor(Math.random() * 2000) + 500;
  const gst = Math.floor(subtotal * 0.05); // 5% GST
  return {
    id: `INV-${2000 + i}`,
    billId: `BILL-${500 + i}`,
    date: new Date().toLocaleDateString(),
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
  const pageSize = 6;
  const total = Math.ceil(invoices.length / pageSize);
  const paginated = invoices.slice((page-1)*pageSize, page*pageSize);

  const viewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setDrawerOpen(true);
  };

  const columns = [
    { key: "id", label: "Invoice No", render: (v) => <span className="font-medium text-gray-900 dark:text-white">{v}</span> },
    { key: "billId", label: "Bill ID" },
    { key: "date", label: "Date" },
    { key: "amount", label: "Amount", render: v => <span className="font-semibold text-gray-900 dark:text-white">₹{v}</span> },
  ];
  
  const actions = (invoice) => (
    <>
      <button onClick={() => viewInvoice(invoice)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Receipt className="w-4 h-4 text-blue-600 dark:text-blue-400" /></button>
      <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Download className="w-4 h-4 text-gray-600 dark:text-gray-400" /></button>
    </>
  );

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Invoices</h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable columns={columns} data={paginated} actions={actions} onRowClick={(invoice) => viewInvoice(invoice)} />
        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={page} totalPages={total} onPageChange={setPage} />
        </div>
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Thermal Print Preview">
        {selectedInvoice && (
          <div className="flex flex-col items-center">
            {/* Thermal Receipt Paper Style */}
            <div className="bg-white text-black w-[300px] sm:w-[350px] p-6 shadow-md border border-gray-200 font-mono text-sm leading-tight relative overflow-hidden" style={{ backgroundImage: 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)', backgroundSize: '10px 10px', backgroundPosition: 'top -5px left' }}>
              <div className="text-center mb-4">
                <h2 className="text-xl font-bold mb-1 tracking-wider">CAFE SYSTEM</h2>
                <p className="text-xs">123 Cafe Street, Food City</p>
                <p className="text-xs">GSTIN: 22AAAAA0000A1Z5</p>
                <p className="text-xs">Ph: +91 9876543210</p>
              </div>

              <div className="border-t border-b border-black py-2 mb-4 text-xs">
                <div className="flex justify-between"><span>Inv: {selectedInvoice.id}</span><span>Date: {selectedInvoice.date}</span></div>
                <div className="flex justify-between"><span>Bill: {selectedInvoice.billId}</span></div>
              </div>

              <table className="w-full text-xs mb-4">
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

              <div className="border-t border-black pt-2 mb-6 text-xs space-y-1">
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
                <div className="flex justify-between font-bold text-sm pt-1 border-t border-black mt-1">
                  <span>TOTAL AMOUNT</span>
                  <span>{selectedInvoice.amount.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center text-xs">
                <p>*** THANK YOU FOR VISITING ***</p>
                <p>Please Come Again!</p>
              </div>
              
              {/* Jagged bottom edge effect */}
              <div className="absolute bottom-0 left-0 right-0 h-2 bg-gray-50 dark:bg-gray-900" style={{ clipPath: 'polygon(0% 100%, 5% 0%, 10% 100%, 15% 0%, 20% 100%, 25% 0%, 30% 100%, 35% 0%, 40% 100%, 45% 0%, 50% 100%, 55% 0%, 60% 100%, 65% 0%, 70% 100%, 75% 0%, 80% 100%, 85% 0%, 90% 100%, 95% 0%, 100% 100%)' }}></div>
            </div>

            <div className="w-full mt-6 flex gap-3">
              <button className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 shadow-sm transition-colors"><Download className="w-4 h-4"/> Download PDF</button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}