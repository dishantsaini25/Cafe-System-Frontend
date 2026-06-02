// src/app/admin/page.js
"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  CheckCircle,
  DollarSign,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const stats = [
  { title: "Today's Revenue", value: "₹12,450", change: "+12%", icon: DollarSign, color: "bg-green-100 text-green-600" },
  { title: "Total Orders", value: "86", change: "+8%", icon: ShoppingBag, color: "bg-blue-100 text-blue-600" },
  { title: "Pending Orders", value: "12", change: "-2%", icon: Clock, color: "bg-orange-100 text-orange-600" },
  { title: "Completed", value: "74", change: "+15%", icon: CheckCircle, color: "bg-purple-100 text-purple-600" },
];

const salesData = [
  { name: "Mon", sales: 4200 },
  { name: "Tue", sales: 5800 },
  { name: "Wed", sales: 3500 },
  { name: "Thu", sales: 7100 },
  { name: "Fri", sales: 8900 },
  { name: "Sat", sales: 11200 },
  { name: "Sun", sales: 9800 },
];

const topItems = [
  { name: "Cappuccino", sold: 45 },
  { name: "Margherita Pizza", sold: 32 },
  { name: "Caesar Salad", sold: 28 },
  { name: "Iced Latte", sold: 24 },
];

const COLORS = ["#f59e0b", "#ef4444", "#10b981", "#3b82f6"];

export default function DashboardPage() {
  const [liveOrders, setLiveOrders] = useState([
    { id: "#ORD-001", table: 5, items: 3, time: "2 min ago", status: "pending" },
    { id: "#ORD-002", table: 2, items: 2, time: "5 min ago", status: "preparing" },
    { id: "#ORD-003", table: 8, items: 4, time: "12 min ago", status: "ready" },
  ]);

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{stat.title}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <span className="text-xs text-green-600 font-medium">{stat.change}</span>
            </div>
            <div className={`p-2 rounded-lg ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts - Small size as requested */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-3">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Weekly Sales (₹)</h3>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={salesData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Line type="monotone" dataKey="sales" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-3">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Top Selling Items</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={topItems} dataKey="sold" nameKey="name" cx="50%" cy="50%" outerRadius={50} label={{ fontSize: 10 }}>
                {topItems.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Live Orders Feed */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Live Orders</h3>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {liveOrders.map((order) => (
            <div key={order.id} className="p-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors">
              <div>
                <p className="font-medium text-sm text-gray-900 dark:text-white">{order.id}</p>
                <p className="text-xs text-gray-500">Table {order.table} · {order.items} items</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{order.time}</p>
              </div>
              <span className={`px-2 py-0.5 text-[10px] uppercase font-semibold rounded-full ${
                order.status === "pending" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500" :
                order.status === "preparing" ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500" : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500"
              }`}>
                {order.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}