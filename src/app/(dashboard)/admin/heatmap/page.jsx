"use client";
/**
 * /admin/heatmap — Live Cafe Floor Heatmap
 * Real-time table status: FREE (green) | OCCUPIED (amber) | BILL_PENDING (red) | RESERVED (blue)
 * Socket.io "table:status" events update the grid instantly.
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { tablesService } from "@/services/tables.service";
import { ordersService }  from "@/services/orders.service";
import { billingService } from "@/services/billing.service";
import Drawer from "@/components/ui/Drawer";
import { toast } from "react-toastify";
import {
  RefreshCw, Loader2, Users, Clock, Receipt,
  LogOut, CheckCircle, Wifi, WifiOff,
} from "lucide-react";
import { io as socketIO } from "socket.io-client";
import Cookies from "js-cookie";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://cafe-system-backend-9hw2.onrender.com/api/v1").replace("/api/v1", "");

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS = {
  FREE: {
    label: "Available",
    bg:    "linear-gradient(135deg,#166534,#15803d)",
    ring:  "rgba(34,197,94,0.4)",
    dot:   "#4ade80",
    text:  "#dcfce7",
    badge: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
  OCCUPIED: {
    label: "Occupied",
    bg:    "linear-gradient(135deg,#92400e,#b45309)",
    ring:  "rgba(245,158,11,0.4)",
    dot:   "#fbbf24",
    text:  "#fef3c7",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  },
  BILL_PENDING: {
    label: "Bill Pending",
    bg:    "linear-gradient(135deg,#991b1b,#b91c1c)",
    ring:  "rgba(239,68,68,0.5)",
    dot:   "#f87171",
    text:  "#fee2e2",
    badge: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
  RESERVED: {
    label: "Reserved",
    bg:    "linear-gradient(135deg,#1e3a5f,#1d4ed8)",
    ring:  "rgba(96,165,250,0.4)",
    dot:   "#93c5fd",
    text:  "#dbeafe",
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  },
};

// ── Single table card ─────────────────────────────────────────────────────────
function TableCard({ table, onClick, justUpdated }) {
  const cfg    = STATUS[table.status] || STATUS.FREE;
  const order  = table.orders?.[0];
  const elapsed = order
    ? Math.round((Date.now() - new Date(order.createdAt)) / 60000)
    : null;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onClick(table)}
      className="relative flex flex-col items-center justify-center rounded-2xl p-3 cursor-pointer text-center"
      style={{
        background:  cfg.bg,
        boxShadow:   justUpdated
          ? `0 0 0 3px ${cfg.dot}, 0 8px 24px rgba(0,0,0,0.4)`
          : `0 0 0 1px ${cfg.ring}, 0 4px 16px rgba(0,0,0,0.3)`,
        minHeight: "96px",
        transition: "box-shadow 0.4s ease",
      }}
    >
      {/* Pulse ring on recent update */}
      <AnimatePresence>
        {justUpdated && (
          <motion.div
            initial={{ opacity: 0.8, scale: 1 }}
            animate={{ opacity: 0, scale: 1.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ border: `2px solid ${cfg.dot}` }}
          />
        )}
      </AnimatePresence>

      {/* Table number */}
      <p className="text-2xl font-black leading-none" style={{ color: cfg.text }}>
        {table.number}
      </p>
      <p className="text-[9px] font-semibold uppercase tracking-widest mt-0.5 opacity-70"
        style={{ color: cfg.text }}>
        Table
      </p>

      {/* Status dot */}
      <div className="flex items-center gap-1 mt-2">
        <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: cfg.dot }} />
        <span className="text-[9px] font-bold uppercase tracking-wide" style={{ color: cfg.text, opacity: 0.85 }}>
          {cfg.label}
        </span>
      </div>

      {/* Capacity */}
      <p className="text-[9px] mt-1 opacity-50" style={{ color: cfg.text }}>
        {table.capacity} seats · {table.area?.toLowerCase()}
      </p>

      {/* Elapsed time for occupied */}
      {elapsed !== null && (
        <div className="absolute top-2 right-2 flex items-center gap-0.5"
          style={{ color: cfg.text, opacity: 0.7 }}>
          <Clock size={9} />
          <span className="text-[9px] font-semibold">{elapsed}m</span>
        </div>
      )}

      {/* Order number badge */}
      {order && (
        <div className="absolute bottom-2 left-2 text-[8px] font-mono opacity-60"
          style={{ color: cfg.text }}>
          #{order.orderNumber?.slice(-4)}
        </div>
      )}
    </motion.button>
  );
}

// ── Table Detail Drawer ───────────────────────────────────────────────────────
function TableDetailDrawer({ table, open, onClose, onTableUpdated }) {
  const [clearing,  setClearing]  = useState(false);
  const [billing,   setBilling]   = useState(false);
  const order = table?.orders?.[0];
  const cfg   = STATUS[table?.status] || STATUS.FREE;

  const handleClear = async () => {
    if (!window.confirm(`Clear Table ${table.number}? This will end the customer session.`)) return;
    setClearing(true);
    try {
      await tablesService.checkOut(table.id);
      toast.success(`Table ${table.number} cleared`);
      onTableUpdated({ ...table, status: "FREE", orders: [], currentOrderId: null });
      onClose();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to clear table"); }
    finally { setClearing(false); }
  };

  return (
    <Drawer isOpen={open} onClose={onClose} title={`Table ${table?.number} — ${cfg.label}`}>
      {table && (
        <div className="space-y-4 text-xs">
          {/* Status badge */}
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${cfg.badge}`}>
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: cfg.dot }} />
            {cfg.label}
          </div>

          {/* Table info */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Capacity", value: `${table.capacity} seats` },
              { label: "Area",     value: table.area?.toLowerCase() },
              { label: "Status",   value: cfg.label },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 dark:bg-gray-900/60 rounded-sm p-2 text-center border border-gray-200 dark:border-gray-800">
                <p className="font-bold text-gray-900 dark:text-white text-xs">{value}</p>
                <p className="text-[9px] text-gray-400 mt-0.5 uppercase tracking-wide">{label}</p>
              </div>
            ))}
          </div>

          {/* Current order */}
          {order ? (
            <div className="border border-gray-200 dark:border-gray-700 rounded-sm overflow-hidden">
              <div className="bg-gray-50 dark:bg-gray-900/50 px-3 py-2 border-b border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-900 dark:text-white">Order #{order.orderNumber}</span>
                  <span className="text-[10px] text-gray-400">
                    {Math.round((Date.now() - new Date(order.createdAt)) / 60000)} min ago
                  </span>
                </div>
                {order.customerName && (
                  <p className="text-gray-500 text-[10px] mt-0.5">
                    <Users className="inline w-3 h-3 mr-0.5" />{order.customerName}
                  </p>
                )}
              </div>
              <div className="px-3 py-2 space-y-1">
                {order.orderItems?.map((item, i) => (
                  <div key={i} className="flex justify-between text-gray-700 dark:text-gray-300">
                    <span>{item.itemName}</span>
                    <span className="text-gray-400">×{item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="px-3 py-2 bg-gray-50 dark:bg-gray-900/40 border-t border-gray-200 dark:border-gray-700 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-amber-600">Rs.{parseFloat(order.total || 0).toFixed(0)}</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400">
              <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-400" />
              <p>Table is available</p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2 pt-1 border-t border-gray-200 dark:border-gray-700">
            {table.status === "OCCUPIED" && order && (
              <a href={`/admin/orders`}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-sm font-semibold flex items-center justify-center gap-2 transition-colors text-xs no-underline">
                <Receipt className="w-3.5 h-3.5" /> Go to Orders → Generate Bill
              </a>
            )}
            {(table.status === "BILL_PENDING" || table.status === "OCCUPIED") && (
              <button onClick={handleClear} disabled={clearing}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
                {clearing ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Clearing...</>
                           : <><LogOut className="w-3.5 h-3.5" />Clear Table</>}
              </button>
            )}
            {table.status === "FREE" && (
              <p className="text-center text-xs text-gray-400 py-2">
                No actions needed — table is available
              </p>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}

// ── Main Heatmap Page ─────────────────────────────────────────────────────────
export default function HeatmapPage() {
  const [tables,      setTables]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [connected,   setConnected]   = useState(false);
  const [selected,    setSelected]    = useState(null);
  const [drawerOpen,  setDrawerOpen]  = useState(false);
  const [updated,     setUpdated]     = useState({});
  const socketRef = useRef(null);

  // ── Fetch tables ────────────────────────────────────────────────────────────
  const fetchTables = useCallback(async () => {
    try {
      const data = await tablesService.getAll();
      setTables(data || []);
      setLastRefresh(new Date());
    } catch { toast.error("Failed to fetch tables"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTables(); }, [fetchTables]);

  // ── Socket.io for real-time updates ─────────────────────────────────────────
  useEffect(() => {
    const accessToken = Cookies.get("accessToken");
    if (!accessToken) return;

    const socket = socketIO(`${API_BASE}/admin`, {
      auth: { token: accessToken },
      transports: ["websocket", "polling"],
      reconnection: true,
    });

    socketRef.current = socket;

    socket.on("connect",    () => { setConnected(true); });
    socket.on("disconnect", () => { setConnected(false); });

    // Listen for table status changes
    socket.on("table:status", ({ tableId, status }) => {
      setTables(prev => prev.map(t =>
        t.id === tableId ? { ...t, status } : t
      ));
      // Trigger pulse animation
      setUpdated(prev => ({ ...prev, [tableId]: true }));
      setTimeout(() => setUpdated(prev => ({ ...prev, [tableId]: false })), 2000);
      setLastRefresh(new Date());
    });

    // Also refresh on billing/order events
    socket.on("billing:created", () => fetchTables());
    socket.on("order:new",       () => fetchTables());

    return () => { socket.disconnect(); };
  }, [token, fetchTables]);

  // ── Polling fallback every 30s ───────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => fetchTables(), 30000);
    return () => clearInterval(interval);
  }, [fetchTables]);

  // ── Stats ────────────────────────────────────────────────────────────────────
  const stats = {
    total:       tables.length,
    free:        tables.filter(t => t.status === "FREE").length,
    occupied:    tables.filter(t => t.status === "OCCUPIED").length,
    billPending: tables.filter(t => t.status === "BILL_PENDING").length,
    reserved:    tables.filter(t => t.status === "RESERVED").length,
  };

  const handleTableClick = (table) => {
    setSelected(table);
    setDrawerOpen(true);
  };

  const handleTableUpdated = (updatedTable) => {
    setTables(prev => prev.map(t => t.id === updatedTable.id ? updatedTable : t));
  };

  // Group tables by area
  const areas = [...new Set(tables.map(t => t.area))].sort();

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Live Cafe Heatmap</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Real-time table status · {lastRefresh ? `Updated ${lastRefresh.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : "Loading..."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Connection indicator */}
          <div className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full border"
            style={{
              background: connected ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)",
              borderColor: connected ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)",
              color: connected ? "#16a34a" : "#dc2626",
            }}>
            {connected
              ? <><Wifi className="w-3 h-3" /> Live</>
              : <><WifiOff className="w-3 h-3" /> Polling</>}
          </div>
          <button onClick={fetchTables} disabled={loading}
            className="flex items-center gap-1.5 text-xs border border-gray-200 dark:border-gray-700 px-2.5 py-1.5 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors disabled:opacity-50">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Available",    count: stats.free,        color: "text-green-600 dark:text-green-400",  bg: "bg-green-50 dark:bg-green-950/30",  border: "border-green-200/50 dark:border-green-900/30" },
          { label: "Occupied",     count: stats.occupied,    color: "text-amber-600 dark:text-amber-400",  bg: "bg-amber-50 dark:bg-amber-950/30",  border: "border-amber-200/50 dark:border-amber-900/30" },
          { label: "Bill Pending", count: stats.billPending, color: "text-red-600 dark:text-red-400",      bg: "bg-red-50 dark:bg-red-950/30",      border: "border-red-200/50 dark:border-red-900/30" },
          { label: "Total",        count: stats.total,       color: "text-gray-700 dark:text-gray-300",    bg: "bg-gray-50 dark:bg-gray-800/50",    border: "border-gray-200 dark:border-gray-700" },
        ].map(({ label, count, color, bg, border }) => (
          <div key={label} className={`rounded-sm p-3 border ${bg} ${border} text-center`}>
            <p className={`text-2xl font-black ${color}`}>{count}</p>
            <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-[10px]">
        {Object.entries(STATUS).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm" style={{ background: cfg.bg }} />
            <span className="text-gray-500 dark:text-gray-400 font-semibold">{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* Floor map */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
        </div>
      ) : tables.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">No tables found. Add tables from the Tables page.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {areas.map(area => {
            const areaTables = tables.filter(t => t.area === area);
            return (
              <div key={area}>
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2">
                  <span className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                  {area?.replace("_", " ")}
                  <span className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                  {areaTables.map(table => (
                    <TableCard
                      key={table.id}
                      table={table}
                      onClick={handleTableClick}
                      justUpdated={!!updated[table.id]}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail drawer */}
      <TableDetailDrawer
        table={selected}
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setTimeout(() => setSelected(null), 300); }}
        onTableUpdated={(t) => { handleTableUpdated(t); fetchTables(); }}
      />
    </div>
  );
}
