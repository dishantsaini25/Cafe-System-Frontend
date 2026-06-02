// src/app/admin/orders/page.js
"use client";

import { useState } from "react";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import Tabs from "@/components/ui/Tabs";
import { Eye, Printer, CheckCircle, Clock, Check, Play, ShoppingBag } from "lucide-react";

// Mock orders: Live orders have various statuses. Completed orders have "served" or "completed" status.
const initialOrders = Array.from({ length: 30 }, (_, i) => {
  const isCompleted = i % 3 === 0;
  const status = isCompleted 
    ? "served" 
    : ["pending", "confirmed", "preparing", "ready"][i % 4];
  
  const paymentModes = ["UPI", "Cash", "Card"];
  const paymentMode = isCompleted ? paymentModes[i % 3] : null;

  return {
    id: `ORD-${1000 + i}`,
    table: (i % 10) + 1,
    customer: `Customer ${i + 1}`,
    items: [
      { name: "Pasta Alfredo", qty: 1, price: 250 },
      { name: "Cold Coffee", qty: 2, price: 150 }
    ],
    total: 550,
    status,
    time: new Date(Date.now() - i * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: new Date(Date.now() - i * 3600000).toLocaleDateString([], { day: '2-digit', month: 'short' }),
    paymentMode,
  };
});

export default function OrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  
  // Pagination state for Live Orders
  const [livePage, setLivePage] = useState(1);
  // Pagination state for Completed Orders
  const [historyPage, setHistoryPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pageSize = 8;

  const viewOrder = (order) => {
    setSelectedOrder(order);
    setDrawerOpen(true);
  };

  const updateStatus = (id, newStatus) => {
    const paymentModes = ["UPI", "Cash", "Card"];
    setOrders(prevOrders => 
      prevOrders.map(o => {
        if (o.id === id) {
          const isServing = newStatus === "served";
          return {
            ...o,
            status: newStatus,
            paymentMode: isServing ? o.paymentMode || paymentModes[Math.floor(Math.random() * 3)] : o.paymentMode
          };
        }
        return o;
      })
    );
    if (selectedOrder?.id === id) {
      const isServing = newStatus === "served";
      setSelectedOrder(prev => ({
        ...prev,
        status: newStatus,
        paymentMode: isServing ? prev.paymentMode || paymentModes[Math.floor(Math.random() * 3)] : prev.paymentMode
      }));
    }
  };

  // Filter orders
  const liveOrders = orders.filter(o => o.status !== "served");
  const completedOrders = orders.filter(o => o.status === "served");

  const paginatedLiveOrders = liveOrders.slice((livePage - 1) * pageSize, livePage * pageSize);
  const paginatedHistoryOrders = completedOrders.slice((historyPage - 1) * pageSize, historyPage * pageSize);

  const liveTotalPages = Math.ceil(liveOrders.length / pageSize);
  const historyTotalPages = Math.ceil(completedOrders.length / pageSize);

  const liveColumns = [
    { key: "id", label: "Order ID", render: (val) => <span className="font-semibold text-xs">{val}</span> },
    { key: "table", label: "Table", render: (val) => <span className="text-xs">Table {val}</span> },
    { key: "time", label: "Time", render: (val) => <span className="flex items-center gap-1 text-gray-500 text-[11px]"><Clock className="w-3 h-3"/> {val}</span> },
    { key: "total", label: "Total", render: (val) => <span className="font-semibold text-xs">₹{val}</span> },
    { key: "status", label: "Status", render: (val) => (
      <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm ${
        val === "pending" ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-200/50 dark:border-red-900/30" :
        val === "confirmed" ? "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/30" :
        val === "preparing" ? "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400 border border-purple-200/50 dark:border-purple-900/30" :
        val === "ready" ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400 border border-yellow-200/50 dark:border-yellow-900/30" :
        "bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
      }`}>{val}</span>
    ) },
  ];

  const historyColumns = [
    { key: "id", label: "Order ID", render: (val) => <span className="font-semibold text-xs">{val}</span> },
    { key: "table", label: "Table", render: (val) => <span className="text-xs">Table {val}</span> },
    { key: "date", label: "Date", render: (val, row) => <span className="text-gray-500 text-[11px]">{val} {row.time}</span> },
    { key: "total", label: "Total", render: (val) => <span className="font-semibold text-xs">₹{val}</span> },
    { key: "paymentMode", label: "Payment", render: (val) => (
      <span className={`px-1.5 py-0.5 text-[9px] font-semibold uppercase rounded-sm ${
        val === "UPI" ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400 border border-green-200/30" :
        val === "Card" ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border border-indigo-200/30" :
        "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200/30"
      }`}>{val || "UPI"}</span>
    ) },
    { key: "status", label: "Status", render: () => (
      <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400 border border-green-200/30">COMPLETED</span>
    ) }
  ];

  const liveActions = (order) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); viewOrder(order); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm text-blue-600 dark:text-blue-400" title="View Details"><Eye className="w-3.5 h-3.5" /></button>
      {order.status === "pending" && (
        <button onClick={(e) => { e.stopPropagation(); updateStatus(order.id, "confirmed"); }} className="p-1 hover:bg-green-50 dark:hover:bg-green-950/30 rounded-sm text-green-600 dark:text-green-400" title="Accept"><Check className="w-3.5 h-3.5" /></button>
      )}
      {order.status === "confirmed" && (
        <button onClick={(e) => { e.stopPropagation(); updateStatus(order.id, "preparing"); }} className="p-1 hover:bg-purple-50 dark:hover:bg-purple-950/30 rounded-sm text-purple-600 dark:text-purple-400" title="Prepare"><Play className="w-3.5 h-3.5" /></button>
      )}
      {order.status === "preparing" && (
        <button onClick={(e) => { e.stopPropagation(); updateStatus(order.id, "ready"); }} className="p-1 hover:bg-yellow-50 dark:hover:bg-yellow-950/30 rounded-sm text-yellow-600 dark:text-yellow-400" title="Ready"><CheckCircle className="w-3.5 h-3.5" /></button>
      )}
      {order.status === "ready" && (
        <button onClick={(e) => { e.stopPropagation(); updateStatus(order.id, "served"); }} className="p-1 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-sm text-emerald-600 dark:text-emerald-400" title="Serve"><ShoppingBag className="w-3.5 h-3.5" /></button>
      )}
    </div>
  );

  const historyActions = (order) => (
    <button onClick={(e) => { e.stopPropagation(); viewOrder(order); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm text-blue-600 dark:text-blue-400" title="View Details"><Eye className="w-3.5 h-3.5" /></button>
  );

  const tabs = [
    {
      id: "live",
      label: "Live Orders",
      content: (
        <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <DataTable columns={liveColumns} data={paginatedLiveOrders} actions={liveActions} onRowClick={(order) => viewOrder(order)} />
          <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
            <Pagination currentPage={livePage} totalPages={liveTotalPages} onPageChange={setLivePage} />
          </div>
        </div>
      )
    },
    {
      id: "history",
      label: "Order History",
      content: (
        <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <DataTable columns={historyColumns} data={paginatedHistoryOrders} actions={historyActions} onRowClick={(order) => viewOrder(order)} />
          <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
            <Pagination currentPage={historyPage} totalPages={historyTotalPages} onPageChange={setHistoryPage} />
          </div>
        </div>
      )
    }
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Orders Manager</h1>
        <button className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-sm text-xs font-semibold shadow-sm transition-colors">+ New Order</button>
      </div>

      <div className="mt-1">
        <Tabs tabs={tabs} defaultTab="live" />
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Order Summary">
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-start pb-3 border-b border-gray-100 dark:border-gray-700">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">{selectedOrder.id}</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-0.5">Customer: {selectedOrder.customer}</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1"><Clock className="w-3 h-3"/> {selectedOrder.date} {selectedOrder.time}</p>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-amber-600 dark:text-amber-500">Table {selectedOrder.table}</div>
                <span className={`inline-block mt-1 px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm ${
                  selectedOrder.status === "pending" ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400" :
                  selectedOrder.status === "confirmed" ? "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400" :
                  selectedOrder.status === "preparing" ? "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400" :
                  selectedOrder.status === "ready" ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400" :
                  "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                }`}>
                  {selectedOrder.status}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">Order Items</h4>
              <ul className="space-y-2 border-b border-gray-100 dark:border-gray-700 pb-3">
                {selectedOrder.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between items-center">
                    <span className="text-gray-700 dark:text-gray-300"><span className="font-semibold text-gray-400 mr-1.5">{item.qty}x</span> {item.name}</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{item.price * item.qty}</span>
                  </li>
                ))}
              </ul>
            </div>

            {selectedOrder.status === "served" && (
              <div className="bg-gray-50 dark:bg-gray-900/40 p-2 border border-gray-100 dark:border-gray-800 rounded-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Payment Mode:</span>
                  <span className="font-bold text-gray-800 dark:text-gray-200">{selectedOrder.paymentMode || "UPI"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status:</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">Paid & Settled</span>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Total Amount</span>
              <span className="text-sm font-black text-gray-900 dark:text-white">₹{selectedOrder.total}</span>
            </div>

            <div className="pt-4 flex gap-2">
              {selectedOrder.status !== "served" && (
                <>
                  {selectedOrder.status === "pending" && (
                    <button onClick={() => updateStatus(selectedOrder.id, "confirmed")} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-1.5 rounded-sm font-semibold transition-colors">Accept Order</button>
                  )}
                  {selectedOrder.status === "confirmed" && (
                    <button onClick={() => updateStatus(selectedOrder.id, "preparing")} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-1.5 rounded-sm font-semibold transition-colors">Start Preparing</button>
                  )}
                  {selectedOrder.status === "preparing" && (
                    <button onClick={() => updateStatus(selectedOrder.id, "ready")} className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-1.5 rounded-sm font-semibold transition-colors">Ready to Serve</button>
                  )}
                  {selectedOrder.status === "ready" && (
                    <button onClick={() => updateStatus(selectedOrder.id, "served")} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-sm font-semibold transition-colors">Serve Order</button>
                  )}
                </>
              )}
              <button className="flex-1 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 py-1.5 rounded-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"><Printer className="w-3.5 h-3.5"/> Print KOT</button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}