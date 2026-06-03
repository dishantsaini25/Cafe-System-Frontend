"use client";

import { useState, useEffect, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import Tabs from "@/components/ui/Tabs";
import { reportsService } from "@/services/reports.service";
import { toast } from "react-toastify";
import { Download, Loader2 } from "lucide-react";

export default function ReportsPage() {
  const [range, setRange]         = useState("monthly");
  const [salesData, setSales]     = useState([]);
  const [topItems, setTopItems]   = useState([]);
  const [taxData, setTax]         = useState(null);
  const [loading, setLoading]     = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [sales, items, tax] = await Promise.all([
        reportsService.getSales(range),
        reportsService.getTopItems(8),
        reportsService.getTax(range),
      ]);
      setSales(sales.map((d) => ({ name: d.period, sales: parseFloat(d.sales).toFixed(0), count: d.count })));
      setTopItems(items);
      setTax(tax);
    } catch { toast.error("Failed to load reports"); }
    finally { setLoading(false); }
  }, [range]);

  useEffect(() => { fetch(); }, [fetch]);

  const salesTab = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <div className="flex justify-between items-center mb-4">
        <select value={range} onChange={(e) => setRange(e.target.value)} className="border border-gray-300 dark:border-gray-600 rounded-md p-1.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500">
          <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
        </select>
      </div>
      {loading ? <div className="flex justify-center h-48 items-center"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
      : <ResponsiveContainer width="100%" height={250}>
          <BarChart data={salesData} margin={{ top:10, right:10, left:-20, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius:"8px", border:"none", boxShadow:"0 4px 6px -1px rgb(0 0 0 / 0.1)" }} cursor={{ fill:"rgba(245,158,11,0.1)" }} />
            <Bar dataKey="sales" fill="#f59e0b" radius={[4,4,0,0]} barSize={36} name="Sales (₹)" />
          </BarChart>
        </ResponsiveContainer>}
      {taxData && (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Bills",   value: taxData.billCount },
            { label: "Revenue",       value: `₹${parseFloat(taxData.grandTotal).toLocaleString()}` },
            { label: "Tax Collected", value: `₹${parseFloat(taxData.totalTax).toLocaleString()}` },
            { label: "Discounts",     value: `₹${parseFloat(taxData.discount).toLocaleString()}` },
          ].map((s) => (
            <div key={s.label} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
              <p className="text-base font-bold text-gray-900 dark:text-white mt-0.5">{s.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const itemsTab = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-4">Top Selling Items</h3>
      {loading ? <div className="flex justify-center h-48 items-center"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
      : <ResponsiveContainer width="100%" height={280}>
          <BarChart data={topItems} layout="vertical" margin={{ top:5, right:20, left:60, bottom:5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
            <XAxis type="number" tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize:11, fill:"#374151" }} axisLine={false} tickLine={false} width={80} />
            <Tooltip contentStyle={{ borderRadius:"8px", border:"none" }} />
            <Bar dataKey="totalSold" fill="#f59e0b" radius={[0,4,4,0]} name="Units Sold" />
          </BarChart>
        </ResponsiveContainer>}
    </div>
  );

  const tabs = [
    { id: "sales", label: "Sales Report",   content: salesTab },
    { id: "items", label: "Top Items",      content: itemsTab },
  ];

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Reports & Analytics</h1>
      <Tabs tabs={tabs} defaultTab="sales" />
    </div>
  );
}
