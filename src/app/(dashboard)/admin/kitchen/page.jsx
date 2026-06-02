// src/app/admin/kitchen/page.js
"use client";

import { useState, useRef } from "react";
import { Bell, Check, ChefHat, Utensils, Clock } from "lucide-react";

const mockKitchenOrders = [
  { 
    id: "K1", 
    table: 5, 
    time: "5 min", 
    priority: false, 
    status: "new",
    items: [
      { name: "Cappuccino", qty: 2, category: "Coffee", notes: "Extra Hot, Sugar-free" },
      { name: "Margherita Pizza", qty: 1, category: "Pizza", notes: "Extra Cheese" }
    ]
  },
  { 
    id: "K2", 
    table: 2, 
    time: "12 min", 
    priority: true, 
    status: "new",
    items: [
      { name: "Caesar Salad", qty: 1, category: "Salad", notes: "Dressing on the side" },
      { name: "Pasta Alfredo", qty: 1, category: "Pasta", notes: "Add Mushrooms" }
    ]
  },
  { 
    id: "K3", 
    table: 8, 
    time: "2 min", 
    priority: false, 
    status: "processing",
    items: [
      { name: "Veggie Burger", qty: 3, category: "Burgers", notes: "No onions, double patty" },
      { name: "French Fries", qty: 2, category: "Sides", notes: "Peri-peri seasoning" }
    ]
  },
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
    processing: { label: "Processing", color: "bg-blue-550 dark:bg-blue-600", icon: <ChefHat className="w-3 h-3" /> },
  };

  return (
    <div>
      <h1 className="text-lg font-bold mb-3 text-gray-900 dark:text-white">Kitchen Display</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {orders.map(order => {
          const config = statusConfig[order.status];
          return (
            <div key={order.id} className={`bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm ${order.priority ? "ring-1.5 ring-red-500" : ""}`}>
              {/* Status Header */}
              <div className={`${config.color} px-3 py-1 flex items-center justify-between`}>
                <span className="text-white text-[10px] font-bold uppercase flex items-center gap-1">{config.icon} {config.label}</span>
                {order.priority && <span className="bg-white/25 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm uppercase">Priority</span>}
              </div>

              {/* Order Body */}
              <div className="p-3 text-xs">
                <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-gray-100 dark:border-gray-750">
                  <span className="font-bold text-gray-900 dark:text-white">Table {order.table}</span>
                  <span className="text-[10px] text-gray-400 flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> {order.time}</span>
                </div>
                
                {/* Customizations display */}
                <div className="space-y-2 mb-3.5">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="bg-gray-50/50 dark:bg-gray-900/30 p-1.5 border border-gray-100 dark:border-gray-850 rounded-sm">
                      <div className="flex justify-between font-semibold">
                        <span className="text-gray-800 dark:text-gray-250"><span className="text-amber-600 dark:text-amber-500">{item.qty}x</span> {item.name}</span>
                        <span className="text-[9px] uppercase tracking-wider text-gray-400 bg-gray-105 dark:bg-gray-800 px-1 rounded-sm">{item.category}</span>
                      </div>
                      {item.notes && (
                        <p className="text-[10px] text-red-500 dark:text-red-400 mt-0.5 italic">★ {item.notes}</p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Action Button based on status */}
                {order.status === "new" && (
                  <button onClick={() => acceptOrder(order.id)} className="w-full bg-amber-600 hover:bg-amber-700 text-white py-1.5 rounded-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                    <Check className="w-3.5 h-3.5" /> Accept Order
                  </button>
                )}
                {order.status === "processing" && (
                  <button onClick={() => serveOrder(order.id)} className="w-full bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                    <Utensils className="w-3.5 h-3.5" /> Ready to Serve
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {orders.length === 0 && (
          <p className="text-gray-500 dark:text-gray-400 col-span-full text-center py-8 text-xs">No pending orders in the kitchen.</p>
        )}
      </div>
    </div>
  );
}