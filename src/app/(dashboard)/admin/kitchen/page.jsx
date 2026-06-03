"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { kitchenService } from "@/services/kitchen.service";
import { toast } from "react-toastify";
import { Bell, Check, ChefHat, Utensils, Clock, Loader2, RefreshCw } from "lucide-react";

export default function KitchenPage() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing]   = useState(null);
  const audioRef              = useRef(null);
  const prevCount             = useRef(0);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await kitchenService.getOrders();
      // Play beep if new orders arrived
      if (data.length > prevCount.current && prevCount.current !== 0) {
        if (typeof window !== "undefined") {
          if (!audioRef.current) audioRef.current = new Audio("/beep.mp3");
          audioRef.current.play().catch(() => {});
        }
      }
      prevCount.current = data.length;
      setOrders(data);
    } catch { }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchOrders();
    const t = setInterval(fetchOrders, 15000); // auto-refresh every 15s
    return () => clearInterval(t);
  }, [fetchOrders]);

  const handleAccept = async (id) => {
    setActing(id);
    try {
      const updated = await kitchenService.accept(id);
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: "IN_KITCHEN" } : o)));
      toast.success("Order accepted — cooking started");
    } catch (err) { toast.error(err.response?.data?.message || "Action failed"); }
    finally { setActing(null); }
  };

  const handleReady = async (id) => {
    setActing(id);
    try {
      await kitchenService.markReady(id);
      setOrders((prev) => prev.filter((o) => o.id !== id));
      if (typeof window !== "undefined") {
        if (!audioRef.current) audioRef.current = new Audio("/beep.mp3");
        audioRef.current.play().catch(() => {});
      }
      toast.success("Order marked as ready to serve!");
    } catch (err) { toast.error(err.response?.data?.message || "Action failed"); }
    finally { setActing(null); }
  };

  const statusConfig = {
    CONFIRMED:  { label: "New Order",  bg: "bg-amber-500",  Icon: Bell },
    IN_KITCHEN: { label: "Cooking",    bg: "bg-blue-600",   Icon: ChefHat },
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 text-amber-600 animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Kitchen Display</h1>
        <button onClick={() => { setLoading(true); fetchOrders(); }} className="flex items-center gap-1 text-xs text-amber-600 hover:underline">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <ChefHat className="w-16 h-16 mb-3 opacity-30" />
          <p className="text-sm font-medium">No pending kitchen orders</p>
          <p className="text-xs mt-1">Auto-refreshes every 15 seconds</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {orders.map((order) => {
            const cfg = statusConfig[order.status] || statusConfig.CONFIRMED;
            const isActing = acting === order.id;
            return (
              <div key={order.id} className={`bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm ${order.priority ? "ring-2 ring-red-500" : ""}`}>
                <div className={`${cfg.bg} px-3 py-1.5 flex items-center justify-between`}>
                  <span className="text-white text-[10px] font-bold uppercase flex items-center gap-1.5">
                    <cfg.Icon className="w-3 h-3" /> {cfg.label}
                  </span>
                  <span className="text-white text-[10px] font-semibold flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="p-3 text-xs">
                  <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-gray-100 dark:border-gray-700">
                    <span className="font-bold text-gray-900 dark:text-white">Table {order.table?.number}</span>
                    <span className="text-[10px] text-gray-400">{order.orderNumber}</span>
                  </div>
                  <div className="space-y-1.5 mb-3">
                    {order.orderItems?.map((item, i) => (
                      <div key={i} className="bg-gray-50/50 dark:bg-gray-900/30 p-1.5 border border-gray-100 dark:border-gray-800 rounded-sm">
                        <div className="flex justify-between font-semibold">
                          <span className="text-gray-800 dark:text-gray-200"><span className="text-amber-600 dark:text-amber-500">{item.quantity}x</span> {item.itemName}</span>
                          <span className="text-[9px] uppercase text-gray-400 bg-gray-100 dark:bg-gray-800 px-1 rounded-sm">{item.menuItem?.category?.name}</span>
                        </div>
                        {item.notes && <p className="text-[10px] text-red-500 mt-0.5 italic">★ {item.notes}</p>}
                      </div>
                    ))}
                  </div>
                  {order.status === "CONFIRMED" && (
                    <button onClick={() => handleAccept(order.id)} disabled={isActing} className="w-full bg-amber-600 hover:bg-amber-700 text-white py-1.5 rounded-sm font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60">
                      {isActing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} Accept Order
                    </button>
                  )}
                  {order.status === "IN_KITCHEN" && (
                    <button onClick={() => handleReady(order.id)} disabled={isActing} className="w-full bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-sm font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60">
                      {isActing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Utensils className="w-3.5 h-3.5" />} Ready to Serve
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
