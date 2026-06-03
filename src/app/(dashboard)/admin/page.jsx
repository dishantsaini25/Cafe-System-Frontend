"use client";

import { useState, useEffect } from "react";
import { DollarSign, ShoppingBag, Clock, CheckCircle, Loader2 } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { reportsService } from "@/services/reports.service";
import { ordersService } from "@/services/orders.service";
import { toast } from "react-toastify";

const COLORS = ["#f59e0b", "#ef4444", "#10b981", "#3b82f6", "#8b5cf6"];

export default function DashboardPage() {
  const [stats, setStats]       = useState(null);
  const [salesData, setSales]   = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [liveOrders, setLive]   = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, sales, items, live] = await Promise.all([
          reportsService.getDashboard(),
          reportsService.getSales("daily"),
          reportsService.getTopItems(5),
          ordersService.getLive(),
        ]);
        setStats(s);
        setSales(sales.map((d) => ({ name: d.period, sales: d.sales })));
        setTopItems(items);
        setLive(live.slice(0, 5));
      } catch (err) {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    load();
    // Auto-refresh every 30s
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  const statCards = stats
    ? [
        { title: "Today's Revenue", value: `₹${parseFloat(stats.todayRevenue).toLocaleString()}`, icon: DollarSign, color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" },
        { title: "Total Orders",    value: stats.totalOrders,    icon: ShoppingBag, color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" },
        { title: "Pending Orders",  value: stats.pendingOrders,  icon: Clock,       color: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" },
        { title: "Completed",       value: stats.completedOrders,icon: CheckCircle, color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{stat.title}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </div>
            <div className={`p-2 rounded-lg ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-3">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Sales (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={salesData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
              <Line type="monotone" dataKey="sales" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-3">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Top Selling Items</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={topItems} dataKey="totalSold" nameKey="name" cx="50%" cy="50%" outerRadius={55} label={({ name }) => name}>
                {topItems.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px", border: "none" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Live Orders */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Live Orders</h3>
          <span className="text-xs text-gray-400">Auto-refreshes every 30s</span>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {liveOrders.length === 0 ? (
            <p className="text-center text-xs text-gray-400 py-8">No active orders</p>
          ) : (
            liveOrders.map((order) => (
              <div key={order.id} className="p-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div>
                  <p className="font-medium text-sm text-gray-900 dark:text-white">{order.orderNumber}</p>
                  <p className="text-xs text-gray-500">Table {order.table?.number} · {order.orderItems?.length} items</p>
                </div>
                <span className={`px-2 py-0.5 text-[10px] uppercase font-semibold rounded-full ${
                  order.status === "PENDING"     ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" :
                  order.status === "IN_KITCHEN"  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" :
                  order.status === "READY"       ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" :
                  "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                }`}>
                  {order.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
