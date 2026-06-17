"use client";

import { useState, useEffect, useCallback } from "react";
import DataTable from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import { invoicesService } from "@/services/invoices.service";
import { settingsService } from "@/services/settings.service";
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

const FILTERS = ["all", "day", "weekly", "monthly"];

/** Parse customer info from order notes string */
function parseNotes(notes) {
  const info = { phone: null, email: null, members: null };
  if (!notes) return info;
  const parts = notes.split(" | ");
  for (const part of parts) {
    if (part.startsWith("Phone: "))   info.phone   = part.replace("Phone: ", "").trim();
    if (part.startsWith("Email: "))   info.email   = part.replace("Email: ", "").trim();
    if (part.startsWith("Members: ")) info.members = part.replace("Members: ", "").trim();
  }
  if (info.phone === "—") info.phone = null;
  if (info.email === "—") info.email = null;
  return info;
}

export default function InvoicesPage() {
  const [invoices, setInvoices]        = useState([]);
  const [total, setTotal]              = useState(0);
  const [page, setPage]                = useState(1);
  const [filter, setFilter]            = useState("all");
  const [loading, setLoading]          = useState(true);
  const [selectedInvoice, setSelected] = useState(null);
  const [drawerOpen, setDrawerOpen]    = useState(false);
  const [emailing, setEmailing]        = useState(false);
  const [cafeInfo, setCafeInfo]        = useState({});
  const pageSize = 6;

  // Fetch cafe settings once
  useEffect(() => {
    settingsService.getCafe()
      .then((data) => setCafeInfo(data || {}))
      .catch(() => {});
  }, []);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await invoicesService.getAll({
        page,
        limit: pageSize,
        filter: filter === "all" ? undefined : filter,
      });
      setInvoices(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to load invoices");
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  const viewInvoice = async (inv) => {
    setSelected(inv);
    setDrawerOpen(true);
    try {
      const full = await invoicesService.getById(inv.id);
      setSelected(full);
    } catch {
      // keep list data if getById fails
    }
  };

  const handleEmail = async (inv) => {
    const email = window.prompt("Enter customer email:");
    if (!email) return;
    setEmailing(true);
    try {
      await invoicesService.emailInvoice(inv.id, email);
      toast.success(`Invoice emailed to ${email}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Email failed");
    } finally {
      setEmailing(false);
    }
  };

  const handlePrintInvoice = async (inv) => {
    try {
      await printService.addJob({
        type:          "INVOICE",
        referenceId:   inv.invoiceNumber,
        referenceType: "INVOICE",
        copies:        1,
        invoiceId:     inv.id,
      });
      toast.success(`Print job enqueued for Invoice #${inv.invoiceNumber} ✓`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add print job");
    }
  };

  const handleGmailShare = (inv) => {
    const cafeName = cafeInfo.name || "Cafe";
    const subject  = encodeURIComponent(`Invoice ${inv.invoiceNumber} — ${cafeName}`);
    const pdfUrl   = invoicesService.pdfUrl(inv.id);
    const body     = encodeURIComponent(
      `Dear Guest,\n\nThank you for dining with us at ${cafeName}!\n\nHere are your invoice details:\n- Invoice No: ${inv.invoiceNumber}\n- Bill No: ${inv.bill?.billNumber || "N/A"}\n- Date: ${new Date(inv.createdAt).toLocaleDateString()}\n- Amount Paid: Rs.${parseFloat(inv.total).toFixed(0)}\n\nYou can view and download your full PDF invoice here:\n${pdfUrl}\n\nWe hope to see you again soon!\n\nWarm regards,\n${cafeName} Team`
    );
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
    window.open(gmailUrl, "_blank");
  };

  const columns = [
    { key: "invoiceNumber", label: "Invoice No", render: (v) => <span className="font-semibold text-xs">{v}</span> },
    { key: "bill",          label: "Bill ID",    render: (_, r) => <span className="text-xs text-gray-500">{r.bill?.billNumber}</span> },
    { key: "createdAt",     label: "Date",       render: (v) => <span className="text-xs text-gray-500">{new Date(v).toLocaleDateString()}</span> },
    { key: "total",         label: "Amount",     render: (v) => <span className="font-bold text-xs">Rs.{parseFloat(v).toFixed(0)}</span> },
  ];

  const actions = (inv) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); viewInvoice(inv); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="View Detail">
        <Receipt className="w-3.5 h-3.5 text-blue-600" />
      </button>
      <a href={invoicesService.pdfUrl(inv.id)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="p-1 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-sm" title="Download PDF">
        <Download className="w-3.5 h-3.5 text-amber-600" />
      </a>
      <button onClick={(e) => { e.stopPropagation(); handlePrintInvoice(inv); }} className="p-1 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-sm" title="Print Invoice">
        <Printer className="w-3.5 h-3.5 text-amber-600" />
      </button>
      <button onClick={(e) => { e.stopPropagation(); handleGmailShare(inv); }} className="p-1 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-sm" title="Share via Gmail">
        <GmailIcon className="w-3.5 h-3.5" />
      </button>
      <button onClick={(e) => { e.stopPropagation(); handleEmail(inv); }} disabled={emailing} className="p-1 hover:bg-green-50 rounded-sm" title="Send Email">
        <Mail className="w-3.5 h-3.5 text-green-600" />
      </button>
    </div>
  );

  // ── Drawer preview ───────────────────────────────────────
  const renderDrawer = () => {
    if (!selectedInvoice) return null;
    const customer = parseNotes(selectedInvoice.bill?.order?.notes);
    const custName = selectedInvoice.bill?.order?.customerName || null;
    const hasCustomer = custName || customer.phone || customer.email;

    return (
      <div className="flex flex-col items-center">
        {/* Thermal receipt paper style */}
        <div className="bg-white text-black w-full max-w-xs p-4 shadow border border-gray-200 font-mono text-xs leading-tight">

          {/* Cafe Header */}
          <div className="text-center mb-3 pb-2 border-b border-dashed border-gray-400">
            <h2 className="text-sm font-bold tracking-widest uppercase">
              {cafeInfo.name || "CAFE SYSTEM"}
            </h2>
            {cafeInfo.address && (
              <p className="text-[9px] text-gray-500 mt-0.5">{cafeInfo.address}</p>
            )}
            {(cafeInfo.phone || cafeInfo.gstin) && (
              <p className="text-[9px] text-gray-500">
                {[cafeInfo.phone && `Ph: ${cafeInfo.phone}`, cafeInfo.gstin && `GSTIN: ${cafeInfo.gstin}`].filter(Boolean).join("  |  ")}
              </p>
            )}
          </div>

          {/* Title */}
          <p className="text-center font-bold text-[10px] mb-2">TAX INVOICE</p>

          {/* Invoice Meta */}
          <div className="border-b border-dashed border-gray-400 pb-2 mb-2 text-[9px] space-y-0.5">
            <div className="flex justify-between">
              <span className="text-gray-500">Invoice No:</span>
              <span className="font-bold">{selectedInvoice.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Bill No:</span>
              <span>{selectedInvoice.bill?.billNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Date:</span>
              <span>{new Date(selectedInvoice.createdAt).toLocaleDateString("en-IN")}</span>
            </div>
            {selectedInvoice.bill?.table?.number && (
              <div className="flex justify-between">
                <span className="text-gray-500">Table:</span>
                <span>{selectedInvoice.bill.table.number}</span>
              </div>
            )}
            {selectedInvoice.bill?.paymentMode && (
              <div className="flex justify-between">
                <span className="text-gray-500">Payment:</span>
                <span className="font-bold uppercase">{selectedInvoice.bill.paymentMode}</span>
              </div>
            )}
          </div>

          {/* Customer Details */}
          {hasCustomer && (
            <div className="border-b border-dashed border-gray-400 pb-2 mb-2 text-[9px] space-y-0.5">
              <p className="font-bold text-[9px] uppercase mb-0.5">Customer</p>
              {custName       && <div className="flex justify-between"><span className="text-gray-500">Name:</span><span>{custName}</span></div>}
              {customer.phone && <div className="flex justify-between"><span className="text-gray-500">Mobile:</span><span>{customer.phone}</span></div>}
              {customer.email && <div className="flex justify-between"><span className="text-gray-500">Email:</span><span className="truncate max-w-[120px]">{customer.email}</span></div>}
              {customer.members && <div className="flex justify-between"><span className="text-gray-500">Members:</span><span>{customer.members}</span></div>}
            </div>
          )}

          {/* Items */}
          <table className="w-full text-[9px] mb-2">
            <thead>
              <tr className="border-b border-gray-400">
                <th className="text-left pb-1 font-bold">Item</th>
                <th className="text-center pb-1 font-bold w-6">Qty</th>
                <th className="text-right pb-1 font-bold w-16">Amt</th>
              </tr>
            </thead>
            <tbody>
              {selectedInvoice.bill?.order?.orderItems?.length > 0 ? (
                selectedInvoice.bill.order.orderItems.map((item, i) => (
                  <tr key={i}>
                    <td className="pt-1 pr-1">{item.itemName}</td>
                    <td className="text-center pt-1">{item.quantity}</td>
                    <td className="text-right pt-1">
                      Rs.{(parseFloat(item.itemPrice) * item.quantity).toFixed(0)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="text-center pt-3 text-gray-400 italic">Loading items...</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totals */}
          <div className="border-t border-dashed border-gray-400 pt-2 space-y-0.5 text-[9px]">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>Rs.{parseFloat(selectedInvoice.subtotal).toFixed(2)}</span>
            </div>
            {parseFloat(selectedInvoice.bill?.discount || 0) > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Discount</span>
                <span>-Rs.{parseFloat(selectedInvoice.bill.discount).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-500">
              <span>CGST (2.5%)</span>
              <span>Rs.{parseFloat(selectedInvoice.cgst).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>SGST (2.5%)</span>
              <span>Rs.{parseFloat(selectedInvoice.sgst).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-black text-[11px] pt-1.5 border-t border-gray-400 mt-1">
              <span>TOTAL</span>
              <span>Rs.{parseFloat(selectedInvoice.total).toFixed(2)}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-3 pt-2 border-t border-dashed border-gray-400 text-[9px] text-gray-500 space-y-0.5">
            <p>*** THANK YOU FOR VISITING ***</p>
            <p>Please Come Again!</p>
            <p className="mt-1 text-[8px]">** System Generated Invoice **</p>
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
    );
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Invoices</h1>
        <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800/80 p-0.5 rounded-sm border border-gray-200/20">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all capitalize ${
                filter === f
                  ? "bg-amber-600 text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
          </div>
        ) : invoices.length === 0 ? (
          <p className="text-center text-xs text-gray-400 py-10">No invoices for this period</p>
        ) : (
          <DataTable columns={columns} data={invoices} actions={actions} onRowClick={viewInvoice} />
        )}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination
            currentPage={page}
            totalPages={Math.max(1, Math.ceil(total / pageSize))}
            onPageChange={setPage}
          />
        </div>
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Invoice Preview">
        {renderDrawer()}
      </Drawer>
    </div>
  );
}
