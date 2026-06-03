"use client";

import { useState, useEffect, useCallback } from "react";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import Tabs from "@/components/ui/Tabs";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ordersService } from "@/services/orders.service";
import { toast } from "react-toastify";
import { Eye, Printer, CheckCircle, Clock, Check, Play, ShoppingBag, XCircle, Loader2 } from "lucide-react";

const STATUS_BADGE = {
  PENDING:    "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-200/50",
  CONFIRMED:  "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-200/50",
  IN_KITCHEN: "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400 border border-purple-200/50",
  READY:      "bg-yellow-50 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400 border border-yellow-200/50",
  SERVED:     "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400 border border-green-200/50",
  CANCELLED:  "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
};

export default function OrdersPage() {
  const [orders, setOrders]           = useState([]);
  const [total, setTotal]             = useState(0);
  const [livePage, setLivePage]       = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [loading, setLoading]         = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen]   = useState(false);
  const [updating, setUpdating]       = useState(null);
  const [confirm, setConfirm]         = useState({ open: false, orderId: null });
  const pageSize = 8;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const [liveRes, histRes] = await Promise.all([
        ordersService.getAll({ status: "PENDING,CONFIRMED,IN_KITCHEN,READY", limit: 100 }),
        ordersService.getAll({ status: "SERVED,CLOSED,CANCELLED", limit: 100 }),
      ]);
      const live    = liveRes.data || [];
      const history = histRes.data || [];
      setOrders([...live, ...history]);
      setTotal(live.length + history.length);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const liveOrders      = orders.filter((o) => !["SERVED","CLOSED","CANCELLED"].includes(o.status));
  const completedOrders = orders.filter((o) => ["SERVED","CLOSED","CANCELLED"].includes(o.status));
  const paginatedLive   = liveOrders.slice((livePage-1)*pageSize, livePage*pageSize);
  const paginatedHist   = completedOrders.slice((historyPage-1)*pageSize, historyPage*pageSize);

  const handleStatusUpdate = async (id, newStatus) => {
    setUpdating(id);
    try {
      const updated = await ordersService.updateStatus(id, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...updated } : o)));
      if (selectedOrder?.id === id) setSelectedOrder((p) => ({ ...p, ...updated }));
      toast.success(`Order ${newStatus.toLowerCase()}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Status update failed");
    } finally {
      setUpdating(null);
    }
  };

  const handleCancelConfirm = async () => {
    setConfirm({ open: false, orderId: null });
    setUpdating(confirm.orderId);
    try {
      await ordersService.cancel(confirm.orderId);
      setOrders((prev) => prev.map((o) => o.id === confirm.orderId ? { ...o, status: "CANCELLED" } : o));
      if (selectedOrder?.id === confirm.orderId) setSelectedOrder((p) => ({ ...p, status: "CANCELLED" }));
      toast.success("Order cancelled");
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancel failed");
    } finally {
      setUpdating(null);
    }
  };

  const liveColumns = [
    { key: "orderNumber", label: "Order ID",  render: (v) => <span className="font-semibold text-xs">{v}</span> },
    { key: "table",       label: "Table",     render: (_, r) => <span className="text-xs">Table {r.table?.number}</span> },
    { key: "total",       label: "Total",     render: (v) => <span className="font-semibold text-xs">₹{parseFloat(v).toFixed(0)}</span> },
    { key: "status",      label: "Status",    render: (v) => <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm ${STATUS_BADGE[v]}`}>{v}</span> },
  ];

  const historyColumns = [
    { key: "orderNumber", label: "Order ID",  render: (v) => <span className="font-semibold text-xs">{v}</span> },
    { key: "table",       label: "Table",     render: (_, r) => <span className="text-xs">Table {r.table?.number}</span> },
    { key: "total",       label: "Total",     render: (v) => <span className="font-semibold text-xs">₹{parseFloat(v).toFixed(0)}</span> },
    { key: "paymentMode", label: "Payment",   render: (v) => v ? <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase rounded-sm bg-green-50 text-green-700 border border-green-200/30">{v}</span> : "—" },
    { key: "status",      label: "Status",    render: (v) => <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm ${STATUS_BADGE[v] || ""}`}>{v}</span> },
  ];

  const spin = (id) => updating === id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null;

  const liveActions = (order) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); setDrawerOpen(true); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Eye className="w-3.5 h-3.5 text-blue-600" /></button>
      {order.status === "PENDING"    && <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id,"CONFIRMED"); }} className="p-1 hover:bg-green-50 rounded-sm text-green-600"  disabled={!!updating}>{spin(order.id) || <Check className="w-3.5 h-3.5" />}</button>}
      {order.status === "CONFIRMED"  && <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id,"IN_KITCHEN"); }} className="p-1 hover:bg-purple-50 rounded-sm text-purple-600" disabled={!!updating}>{spin(order.id) || <Play className="w-3.5 h-3.5" />}</button>}
      {order.status === "IN_KITCHEN" && <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id,"READY"); }} className="p-1 hover:bg-yellow-50 rounded-sm text-yellow-600"  disabled={!!updating}>{spin(order.id) || <CheckCircle className="w-3.5 h-3.5" />}</button>}
      {order.status === "READY"      && <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id,"SERVED"); }} className="p-1 hover:bg-emerald-50 rounded-sm text-emerald-600" disabled={!!updating}>{spin(order.id) || <ShoppingBag className="w-3.5 h-3.5" />}</button>}
      {!["SERVED","CLOSED","CANCELLED"].includes(order.status) && (
        <button onClick={(e) => { e.stopPropagation(); setConfirm({ open: true, orderId: order.id }); }} className="p-1 hover:bg-red-50 rounded-sm text-red-500"><XCircle className="w-3.5 h-3.5" /></button>
      )}
    </div>
  );

  const tabs = [
    {
      id: "live", label: `Live Orders (${liveOrders.length})`,
      content: (
        <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
          : <><DataTable columns={liveColumns} data={paginatedLive} actions={liveActions} onRowClick={(o) => { setSelectedOrder(o); setDrawerOpen(true); }} />
            <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
              <Pagination currentPage={livePage} totalPages={Math.max(1,Math.ceil(liveOrders.length/pageSize))} onPageChange={setLivePage} />
            </div></>}
        </div>
      ),
    },
    {
      id: "history", label: `Order History (${completedOrders.length})`,
      content: (
        <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
          : <><DataTable columns={historyColumns} data={paginatedHist} actions={(o) => <button onClick={(e) => { e.stopPropagation(); setSelectedOrder(o); setDrawerOpen(true); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Eye className="w-3.5 h-3.5 text-blue-600" /></button>} onRowClick={(o) => { setSelectedOrder(o); setDrawerOpen(true); }} />
            <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
              <Pagination currentPage={historyPage} totalPages={Math.max(1,Math.ceil(completedOrders.length/pageSize))} onPageChange={setHistoryPage} />
            </div></>}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Orders Manager</h1>
        <button onClick={fetchOrders} className="text-xs text-amber-600 hover:underline">Refresh</button>
      </div>

      <Tabs tabs={tabs} defaultTab="live" />

      {/* Order Detail Drawer */}
      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Order Details">
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-start pb-3 border-b border-gray-100 dark:border-gray-700">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">{selectedOrder.orderNumber}</h3>
                {selectedOrder.customerName && <p className="text-gray-500 mt-0.5">Customer: {selectedOrder.customerName}</p>}
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-amber-600">Table {selectedOrder.table?.number}</div>
                <span className={`inline-block mt-1 px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm ${STATUS_BADGE[selectedOrder.status]}`}>{selectedOrder.status}</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-2">Items</h4>
              <ul className="space-y-2 border-b border-gray-100 dark:border-gray-700 pb-3">
                {selectedOrder.orderItems?.map((item, i) => (
                  <li key={i} className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300"><span className="font-semibold text-gray-400 mr-1">{item.quantity}x</span>{item.itemName}</span>
                    <span className="font-medium">₹{(parseFloat(item.itemPrice) * item.quantity).toFixed(0)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1 text-gray-600 dark:text-gray-400">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{parseFloat(selectedOrder.subtotal||0).toFixed(0)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>₹{parseFloat(selectedOrder.tax||0).toFixed(0)}</span></div>
              <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-1 border-t border-gray-100 dark:border-gray-700"><span>Total</span><span>₹{parseFloat(selectedOrder.total||0).toFixed(0)}</span></div>
            </div>

            {/* Status actions */}
            {!["SERVED","CLOSED","CANCELLED"].includes(selectedOrder.status) && (
              <div className="flex gap-2 pt-2">
                {selectedOrder.status === "PENDING"    && <button onClick={() => handleStatusUpdate(selectedOrder.id,"CONFIRMED")}  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-sm font-semibold" disabled={!!updating}>{updating ? "..." : "Accept"}</button>}
                {selectedOrder.status === "CONFIRMED"  && <button onClick={() => handleStatusUpdate(selectedOrder.id,"IN_KITCHEN")} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-sm font-semibold" disabled={!!updating}>{updating ? "..." : "Send to Kitchen"}</button>}
                {selectedOrder.status === "IN_KITCHEN" && <button onClick={() => handleStatusUpdate(selectedOrder.id,"READY")}      className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded-sm font-semibold" disabled={!!updating}>{updating ? "..." : "Mark Ready"}</button>}
                {selectedOrder.status === "READY"      && <button onClick={() => handleStatusUpdate(selectedOrder.id,"SERVED")}     className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-sm font-semibold" disabled={!!updating}>{updating ? "..." : "Serve Order"}</button>}
                <button onClick={() => setConfirm({ open: true, orderId: selectedOrder.id })} className="px-3 py-2 border border-red-300 text-red-600 rounded-sm font-semibold hover:bg-red-50">Cancel</button>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Confirm Cancel */}
      <ConfirmDialog
        isOpen={confirm.open}
        title="Cancel Order?"
        message="This will cancel the order and notify the kitchen. This cannot be undone."
        confirmLabel="Yes, Cancel Order"
        onConfirm={handleCancelConfirm}
        onCancel={() => setConfirm({ open: false, orderId: null })}
      />
    </div>
  );
}
