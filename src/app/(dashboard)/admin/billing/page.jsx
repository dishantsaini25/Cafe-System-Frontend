"use client";

import { useState, useEffect, useCallback } from "react";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import PrintBill from "@/components/admin/PrintBill";
import { billingService } from "@/services/billing.service";
import { settingsService } from "@/services/settings.service";
import { toast } from "react-toastify";
import { Printer, Receipt, Loader2 } from "lucide-react";

const FILTERS = ["all", "day", "weekly", "monthly"];

/** Parse customer phone + email from order notes */
function parseCustomerContact(notes = "") {
  let phone = null, email = null;
  for (const part of (notes || "").split(" | ")) {
    if (part.startsWith("Phone: ")) {
      const v = part.replace("Phone: ", "").trim();
      if (v && v !== "-" && v !== "--") phone = v;
    }
    if (part.startsWith("Email: ")) {
      const v = part.replace("Email: ", "").trim();
      if (v && v !== "-" && v !== "--") email = v;
    }
  }
  return { phone, email };
}

export default function BillingPage() {
  const [bills, setBills]               = useState([]);
  const [total, setTotal]               = useState(0);
  const [currentPage, setCurrentPage]   = useState(1);
  const [filter, setFilter]             = useState("all");
  const [loading, setLoading]           = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);
  const [drawerOpen, setDrawerOpen]     = useState(false);
  const [showPrint, setShowPrint]       = useState(false);
  const [cafeSettings, setCafeSettings] = useState(null);
  const pageSize = 7;

  const fetchBills = useCallback(async () => {
    setLoading(true);
    try {
      const [res, cafe] = await Promise.all([
        billingService.getAll({
          page: currentPage,
          limit: pageSize,
          filter: filter === "all" ? undefined : filter,
        }),
        settingsService.getCafe().catch(() => null),
      ]);
      setBills(res.data || []);
      setTotal(res.pagination?.total || 0);
      if (cafe) setCafeSettings(cafe);
    } catch {
      toast.error("Failed to load bills");
    } finally {
      setLoading(false);
    }
  }, [currentPage, filter]);

  useEffect(() => { fetchBills(); }, [fetchBills]);

  const handleFilterChange = (f) => { setFilter(f); setCurrentPage(1); };
  const viewBill  = (bill) => { setSelectedBill(bill); setDrawerOpen(true); };
  const printBill = (bill) => { setSelectedBill(bill); setShowPrint(true); };

  const cafeName    = cafeSettings?.name    || "Cafe";
  const cafeAddress = cafeSettings?.address || "";
  const cafeGstin   = cafeSettings?.gstin   || "";
  const cafePhone   = cafeSettings?.phone   || "";

  const columns = [
    {
      key: "billNumber",
      label: "Bill No",
      render: (v) => <span className="font-semibold text-xs">{v}</span>,
    },
    {
      key: "order",
      label: "Order",
      render: (_, r) => <span className="text-xs text-gray-500">{r.order?.orderNumber}</span>,
    },
    {
      key: "table",
      label: "Table",
      render: (_, r) => <span className="text-xs">T-{r.table?.number}</span>,
    },
    {
      key: "order",
      label: "Customer",
      render: (_, r) => {
        const name = r.order?.customerName;
        return <span className="text-xs text-gray-500">{name || "-"}</span>;
      },
    },
    {
      key: "total",
      label: "Total",
      render: (v) => <span className="font-bold text-xs">Rs.{parseFloat(v).toFixed(0)}</span>,
    },
    {
      key: "paymentMode",
      label: "Payment",
      render: (v) => (
        <span className="uppercase text-[9px] bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 px-1.5 py-0.5 rounded-sm font-semibold">
          {v}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (v) => <span className="text-xs text-gray-500">{new Date(v).toLocaleDateString()}</span>,
    },
  ];

  const actions = (bill) => (
    <div className="flex gap-1">
      <button
        onClick={(e) => { e.stopPropagation(); viewBill(bill); }}
        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"
      >
        <Receipt className="w-3.5 h-3.5 text-blue-600" />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); printBill(bill); }}
        className="p-1 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-sm"
      >
        <Printer className="w-3.5 h-3.5 text-amber-600" />
      </button>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Billing History</h1>
        <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800/80 p-0.5 rounded-sm border border-gray-200/20">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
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
        ) : bills.length === 0 ? (
          <p className="text-center text-xs text-gray-400 py-10">No bills found for this period</p>
        ) : (
          <DataTable columns={columns} data={bills} actions={actions} onRowClick={viewBill} />
        )}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination
            currentPage={currentPage}
            totalPages={Math.max(1, Math.ceil(total / pageSize))}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Bill Detail Drawer */}
      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Bill Summary">
        {selectedBill && (() => {
          const { phone, email } = parseCustomerContact(selectedBill.order?.notes || "");
          return (
            <div className="flex flex-col h-full text-xs">
              <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-4 rounded-sm border border-gray-200 dark:border-gray-800 overflow-y-auto">

                {/* Cafe header */}
                <div className="text-center mb-4 pb-3 border-b border-dashed border-gray-300 dark:border-gray-700">
                  <h3 className="font-bold text-base">{cafeName.toUpperCase()}</h3>
                  {cafeAddress && <p className="text-[10px] text-gray-500 mt-0.5">{cafeAddress}</p>}
                  {cafePhone   && <p className="text-[10px] text-gray-500">Tel: {cafePhone}</p>}
                  {cafeGstin   && <p className="text-[10px] text-gray-500">GSTIN: {cafeGstin}</p>}
                  <p className="text-[10px] text-gray-500 mt-1">Bill No: {selectedBill.billNumber}</p>
                  <p className="text-[10px] text-gray-500">{new Date(selectedBill.createdAt).toLocaleString("en-IN")}</p>
                </div>

                {/* Customer details */}
                <div className="mb-3 pb-3 border-b border-dashed border-gray-200 dark:border-gray-800 space-y-0.5">
                  <p className="font-semibold text-gray-700 dark:text-gray-300 text-[11px]">Customer Details</p>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Name</span>
                    <span className="font-medium">{selectedBill.order?.customerName || "-"}</span>
                  </div>
                  {phone && (
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Mobile</span>
                      <span className="font-medium">{phone}</span>
                    </div>
                  )}
                  {email && (
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Email</span>
                      <span className="font-medium truncate ml-2 max-w-[60%]">{email}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Table</span>
                    <span className="font-medium">Table {selectedBill.table?.number}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between font-bold text-gray-500 pb-1.5 border-b border-gray-100 dark:border-gray-800">
                    <span>Item</span>
                    <div className="flex gap-4"><span>Qty</span><span>Price</span></div>
                  </div>
                  {selectedBill.order?.orderItems?.map((item, i) => (
                    <div key={i} className="flex justify-between text-gray-800 dark:text-gray-200">
                      <span>{item.itemName}</span>
                      <div className="flex gap-4 text-right">
                        <span className="w-6 text-gray-500">x{item.quantity}</span>
                        <span className="w-16">Rs.{(parseFloat(item.itemPrice) * item.quantity).toFixed(0)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="border-t border-dashed border-gray-300 dark:border-gray-700 pt-3 space-y-1.5">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span>Rs.{parseFloat(selectedBill.subtotal).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>CGST (2.5%)</span>
                    <span>Rs.{parseFloat(selectedBill.cgst || 0).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>SGST (2.5%)</span>
                    <span>Rs.{parseFloat(selectedBill.sgst || 0).toFixed(0)}</span>
                  </div>
                  {parseFloat(selectedBill.discount || 0) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-Rs.{parseFloat(selectedBill.discount).toFixed(0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-1.5 border-t border-gray-200 dark:border-gray-700">
                    <span>Grand Total</span>
                    <span>Rs.{parseFloat(selectedBill.total).toFixed(0)}</span>
                  </div>
                </div>

                <div className="mt-4 text-center font-bold uppercase bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-1.5 rounded-sm">
                  Payment: {selectedBill.paymentMode}
                </div>
              </div>

              <div className="mt-3 flex gap-2 flex-shrink-0">
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 py-1.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Close
                </button>
                <button
                  onClick={() => printBill(selectedBill)}
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-1.5 rounded-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </div>
          );
        })()}
      </Drawer>

      {/* Print window */}
      {showPrint && selectedBill && (() => {
        const { phone, email } = parseCustomerContact(selectedBill.order?.notes || "");
        return (
          <PrintBill
            cafe={{ name: cafeName, address: cafeAddress, gstin: cafeGstin, phone: cafePhone }}
            bill={{
              id:            selectedBill.billNumber,
              orderId:       selectedBill.order?.orderNumber,
              table:         selectedBill.table?.number,
              date:          new Date(selectedBill.createdAt).toLocaleString("en-IN"),
              customerName:  selectedBill.order?.customerName || null,
              customerPhone: phone,
              customerEmail: email,
              items:         selectedBill.order?.orderItems || [],
              amount:        parseFloat(selectedBill.subtotal).toFixed(0),
              cgst:          parseFloat(selectedBill.cgst || 0).toFixed(0),
              sgst:          parseFloat(selectedBill.sgst || 0).toFixed(0),
              discount:      parseFloat(selectedBill.discount || 0).toFixed(0),
              tax:           parseFloat(selectedBill.tax || 0).toFixed(0),
              total:         parseFloat(selectedBill.total).toFixed(0),
              paymentMode:   selectedBill.paymentMode,
            }}
            onClose={() => setShowPrint(false)}
          />
        );
      })()}
    </div>
  );
}
