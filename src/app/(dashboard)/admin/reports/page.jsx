// src/app/admin/reports/page.js
"use client";

import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import Tabs from "@/components/ui/Tabs";
import { Download } from "lucide-react";

const salesData = [
  { month: "Jan", sales: 125000 },
  { month: "Feb", sales: 142000 },
  { month: "Mar", sales: 168000 },
  { month: "Apr", sales: 155000 },
  { month: "May", sales: 190000 },
];

const inventoryData = [
  { name: "Coffee Beans", stock: 85, reorder: 30 },
  { name: "Milk", stock: 45, reorder: 20 },
  { name: "Sugar", stock: 90, reorder: 25 },
  { name: "Cups", stock: 65, reorder: 50 },
];

export default function ReportsPage() {
  const [range, setRange] = useState("monthly");

  const salesReportContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <div className="flex justify-between items-center mb-4">
        <select 
          className="border border-gray-300 dark:border-gray-600 rounded-md p-1.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500" 
          value={range} 
          onChange={(e) => setRange(e.target.value)}
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
        <button className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 shadow-sm transition-colors">
          <Download className="w-4 h-4"/> Export CSV
        </button>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} cursor={{fill: 'rgba(245, 158, 11, 0.1)'}} />
          <Bar dataKey="sales" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  const inventoryReportContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Stock vs Reorder Level</h3>
        <button className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 shadow-sm transition-colors">
          <Download className="w-4 h-4"/> Export CSV
        </button>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={inventoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          <Line type="monotone" dataKey="stock" stroke="#10b981" strokeWidth={2} name="Current Stock" />
          <Line type="monotone" dataKey="reorder" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" name="Reorder Level" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  const tabs = [
    { id: "sales", label: "Sales Report", content: salesReportContent },
    { id: "inventory", label: "Inventory Report", content: inventoryReportContent },
  ];

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Reports & Analytics</h1>
      <Tabs tabs={tabs} defaultTab="sales" />
    </div>
  );
}