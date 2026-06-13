"use client";

import { useState, useEffect, useCallback } from "react";
import DataTable from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import { invoicesService } from "@/services/invoices.service";
import { printService } from "@/services/print.service";
import { toast } from "react-toastify";
import { Download, Receipt, Mail, Loader2, Printer } from "lucide-react";

// Premium Gmail SVG Icon
const GmailIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4Z" fill="white"/>
    <path d="M22 6V18C22 19.1 21.1 20 20 20H18V8L12 12L6 8V20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4H5L12 9.5L19 4H20C21.1 4 22 4.9 22 6Z" fill="#EA4335"/>
  </svg>
);

const FILTERS = ["all","day","weekly","monthly"];

export default function InvoicesPage() {
  const [invoices, setInvoices]       = useState([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [filter, setFilter]           = useState("all");
  const [loading, setLoading]         = useState(true);
  const [selectedInvoice, setSelected]= useState(null);
  const [drawerOpen, setDrawerOpen]   = useState(false);
  const [emailing, setEmailing]       = useState(false);
  const pageSize = 6;

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await invoicesService.getAll({ page, limit: pageSize, filter: filter === "all" ? undefined : filter });
      setInvoices(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch { toast.error("Failed to load invoices"); }
    finally { setLoading(false); }
  }, [page, filter]);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  const viewInvoice = async (inv) => {
    setSelected(inv);   // show drawer immediately with list data
    setDrawerOpen(true);
    // Then fetch full detail in background for most accurate data
    try {
      const full = await invoicesService.getById(inv.id);
      setSelected(full);
    } catch {
      // keep using list data if getById fails
    }
  };

  const handleEmail = async (inv) => {
    const email = window.prompt("Enter customer email:");
    if (!email) return;
    setEmailing(true);
    try {
      await invoicesService.emailInvoice(inv.id, email);
      toast.success(`Invoice emailed to ${email}`);
    } catch (err) { toast.error(err.response?.data?.message || "Email failed"); }
    finally { setEmailing(false); }
  };

  const handlePrintInvoice = async (inv) => {
    try {
      await printService.addJob({
        type: "INVOICE",
        referenceId: inv.invoiceNumber,
        referenceType: "INVOICE",
        copies: 1,
        invoiceId: inv.id,
      });
      toast.success(`Print job enqueued for Invoice #${inv.invoiceNumber} ✓`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add print job");
    }
  };

  const handleGmailShare = (inv) => {
    const email = inv.bill?.customerPhone ? "" : "";
    const subject = encodeURIComponent(`Invoice ${inv.invoiceNumber} — Beanstalk Cat Café`);
    const pdfUrl = invoicesService.pdfUrl(inv.id);
    const body = encodeURIComponent(
      `Dear Guest,\n\nThank you for dining with us at Beanstalk Cat Café!\n\nHere are your invoice details:\n- Invoice No: ${inv.invoiceNumber}\n- Bill No: ${inv.bill?.billNumber || "N/A"}\n- Date: ${new Date(inv.createdAt).toLocaleDateString()}\n- Amount Paid: ₹${parseFloat(inv.total).toFixed(0)}\n\nYou can view and download your full PDF invoice directly here:\n${pdfUrl}\n\nWe hope to see you and your friends again soon!\n\nWarm regards,\nBeanstalk Cat Café Team`
    );
    const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${subject}&body=${body}`;
    window.open(gmailComposeUrl, "_blank");
  };

  const columns = [
    { key: "invoiceNumber", label: "Invoice No", render: (v) => <span className="font-semibold text-xs">{v}</span> },
    { key: "bill",          label: "Bill ID",    render: (_, r) => <span className="text-xs text-gray-500">{r.bill?.billNumber}</span> },
    { key: "createdAt",     label: "Date",       render: (v) => <span className="text-xs text-gray-500">{new Date(v).toLocaleDateString()}</span> },
    { key: "total",         label: "Amount",     render: (v) => <span className="font-bold text-xs">₹{parseFloat(v).toFixed(0)}</span> },
  ];

  const actions = (inv) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); viewInvoice(inv); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="View Detail"><Receipt className="w-3.5 h-3.5 text-blue-600" /></button>
      <a href={invoicesService.pdfUrl(inv.id)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="p-1 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-sm" title="Download PDF"><Download className="w-3.5 h-3.5 text-amber-600" /></a>
      <button onClick={(e) => { e.stopPropagation(); handlePrintInvoice(inv); }} className="p-1 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-sm" title="Print Invoice"><Printer className="w-3.5 h-3.5 text-amber-600" /></button>
      <button onClick={(e) => { e.stopPropagation(); handleGmailShare(inv); }} className="p-1 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-sm" title="Share via Gmail"><GmailIcon className="w-3.5 h-3.5" /></button>
      <button onClick={(e) => { e.stopPropagation(); handleEmail(inv); }} disabled={emailing} className="p-1 hover:bg-green-50 rounded-sm" title="Send Email"><Mail className="w-3.5 h-3.5 text-green-600" /></button>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Invoices</h1>
        <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800/80 p-0.5 rounded-sm border border-gray-200/20">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => { setFilter(f); setPage(1); }} className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all capitalize ${filter === f ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}>
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
        : invoices.length === 0
          ? <p className="text-center text-xs text-gray-400 py-10">No invoices for this period</p>
          : <DataTable columns={columns} data={invoices} actions={actions} onRowClick={viewInvoice} />}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={page} totalPages={Math.max(1, Math.ceil(total/pageSize))} onPageChange={setPage} />
        </div>
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Invoice Preview">
        {selectedInvoice && (
          <div className="flex flex-col items-center">
            {/* Thermal receipt paper style */}
            <div className="bg-white text-black w-full max-w-sm p-6 shadow border border-gray-200 font-mono text-xs leading-tight">

              {/* Header */}
              <div className="text-center mb-4 pb-3 border-b border-dashed border-gray-400">
                <h2 className="text-base font-bold tracking-widest uppercase">Cafe System</h2>
                <p className="text-[10px] text-gray-600 mt-0.5">GSTIN: 22AAAAA0000A1Z5</p>
                {selectedInvoice.bill?.table?.number && (
                  <p className="text-[10px] text-gray-600">Table: {selectedInvoice.bill.table.number}</p>
                )}
              </div>

              {/* Invoice meta */}
              <div className="border-b border-dashed border-gray-400 pb-3 mb-3 text-[10px] space-y-0.5">
                <div className="flex justify-between">
                  <span className="text-gray-600">Invoice No:</span>
                  <span className="font-bold">{selectedInvoice.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Bill No:</span>
                  <span>{selectedInvoice.bill?.billNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span>{new Date(selectedInvoice.createdAt).toLocaleDateString("en-IN")}</span>
                </div>
                {selectedInvoice.bill?.paymentMode && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment:</span>
                    <span className="font-bold uppercase">{selectedInvoice.bill.paymentMode}</span>
                  </div>
                )}
              </div>

              {/* Items table */}
              <table className="w-full text-[10px] mb-3">
                <thead>
                  <tr className="border-b border-gray-400">
                    <th className="text-left pb-1 font-bold">Item</th>
                    <th className="text-center pb-1 font-bold w-8">Qty</th>
                    <th className="text-right pb-1 font-bold w-16">Amt</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.bill?.order?.orderItems?.length > 0 ? (
                    selectedInvoice.bill.order.orderItems.map((item, i) => (
                      <tr key={i}>
                        <td className="pt-1.5 pr-2">{item.itemName}</td>
                        <td className="text-center pt-1.5">{item.quantity}</td>
                        <td className="text-right pt-1.5">₹{(parseFloat(item.itemPrice) * item.quantity).toFixed(0)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="text-center pt-3 text-gray-400 italic text-[10px]">Loading items...</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Totals */}
              <div className="border-t border-dashed border-gray-400 pt-2 space-y-1 text-[10px]">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{parseFloat(selectedInvoice.subtotal).toFixed(2)}</span>
                </div>
                {parseFloat(selectedInvoice.bill?.discount || 0) > 0 && (
                  <div className="flex justify-between text-green-700">
                    <span>Discount</span>
                    <span>-₹{parseFloat(selectedInvoice.bill.discount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>CGST (2.5%)</span>
                  <span>₹{parseFloat(selectedInvoice.cgst).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>SGST (2.5%)</span>
                  <span>₹{parseFloat(selectedInvoice.sgst).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-sm pt-1.5 border-t border-gray-400 mt-1">
                  <span>TOTAL</span>
                  <span>₹{parseFloat(selectedInvoice.total).toFixed(2)}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center mt-4 pt-3 border-t border-dashed border-gray-400 text-[10px] text-gray-500 space-y-0.5">
                <p>*** THANK YOU FOR VISITING ***</p>
                <p>Please Come Again!</p>
                <p className="mt-1 text-[9px]">** System Generated Invoice **</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="w-full mt-4 flex flex-col gap-2">
              <div className="flex gap-2 w-full">
                <a
                  href={invoicesService.pdfUrl(selectedInvoice.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </a>
                <button
                  onClick={() => handlePrintInvoice(selectedInvoice)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Invoice
                </button>
              </div>
              <div className="flex gap-2 w-full">
                <button
                  onClick={() => handleGmailShare(selectedInvoice)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <GmailIcon className="w-3.5 h-3.5" /> Gmail Share
                </button>
                <button
                  onClick={() => handleEmail(selectedInvoice)}
                  disabled={emailing}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  {emailing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                  Email (Auto)
                </button>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
