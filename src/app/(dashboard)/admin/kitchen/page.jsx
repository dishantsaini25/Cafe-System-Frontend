// src/app/admin/kitchen/page.js
"use client";

import { useState, useRef } from "react";
import { Bell, Check, ChefHat, Utensils, Clock } from "lucide-react";

const mockKitchenOrders = [
  { id: "K1", table: 5, items: "2x Cappuccino, 1x Pizza", time: "5 min", priority: false, status: "new" },
  { id: "K2", table: 2, items: "1x Salad, 1x Pasta", time: "12 min", priority: true, status: "new" },
  { id: "K3", table: 8, items: "3x Burger, 2x Fries", time: "2 min", priority: false, status: "processing" },
];

export default function KitchenPage() {
  const [orders, setOrders] = useState(mockKitchenOrders);
  const audioRef = useRef(null);

  const playBeep = () => {
    if (typeof window !== "undefined") {
      if (!audioRef.current) {
        audioRef.current = new Audio("/beep.mp3");
      }
      audioRef.current.play().catch(() => {});
    }
  };

  const acceptOrder = (id) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: "processing" } : o));
  };

  const serveOrder = (id) => {
    setOrders(orders.filter(o => o.id !== id));
    playBeep();
  };

  const statusConfig = {
    new: { label: "New Order", color: "bg-amber-500", icon: <Bell className="w-3 h-3" /> },
    processing: { label: "Processing", color: "bg-blue-500", icon: <ChefHat className="w-3 h-3" /> },
  };

  return (
    <div>
      <h1 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Kitchen Display</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {orders.map(order => {
          const config = statusConfig[order.status];
          return (
            <div key={order.id} className={`bg-white dark:bg-gray-800 rounded-sm shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden ${order.priority ? "ring-2 ring-red-500" : ""}`}>
              {/* Status Header */}
              <div className={`${config.color} px-3 py-1.5 flex items-center justify-between`}>
                <span className="text-white text-xs font-bold uppercase flex items-center gap-1.5">{config.icon} {config.label}</span>
                {order.priority && <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase">Priority</span>}
              </div>

              {/* Order Body */}
              <div className="p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-sm text-gray-900 dark:text-white">Table {order.table}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {order.time}</span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">{order.items}</p>

                {/* Action Button based on status */}
                {order.status === "new" && (
                  <button onClick={() => acceptOrder(order.id)} className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-sm text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                    <Check className="w-4 h-4" /> Accept Order
                  </button>
                )}
                {order.status === "processing" && (
                  <button onClick={() => serveOrder(order.id)} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-sm text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                    <Utensils className="w-4 h-4" /> Ready to Serve
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {orders.length === 0 && (
          <p className="text-gray-500 dark:text-gray-400 col-span-full text-center py-8 text-sm">No pending orders in the kitchen.</p>
        )}
      </div>
    </div>
  );
}