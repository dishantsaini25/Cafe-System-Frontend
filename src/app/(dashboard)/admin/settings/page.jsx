// src/app/admin/settings/page.js
"use client";

import { useState } from "react";
import Tabs from "@/components/ui/Tabs";
import { Store, ReceiptIndianRupee } from "lucide-react";

export default function SettingsPage() {
  const [cafe, setCafe] = useState({ 
    name: "Cafe Delight", 
    gstin: "22AAAAA0000A1Z5", 
    email: "contact@cafedelight.com",
    phone: "+91 9876543210",
    address: "123 Cafe Street, Food City",
    openTime: "08:00",
    closeTime: "22:00"
  });

  const [billing, setBilling] = useState({
    gstPercentage: 5,
    currency: "INR"
  });

  const generalContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-4 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Cafe Name</label>
          <input className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={cafe.name} onChange={e => setCafe({...cafe, name: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">GSTIN</label>
          <input className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={cafe.gstin} onChange={e => setCafe({...cafe, gstin: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
          <input type="email" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={cafe.email} onChange={e => setCafe({...cafe, email: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Number</label>
          <input type="text" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={cafe.phone} onChange={e => setCafe({...cafe, phone: e.target.value})} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Full Address</label>
          <textarea rows={2} className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={cafe.address} onChange={e => setCafe({...cafe, address: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Opening Time</label>
          <input type="time" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={cafe.openTime} onChange={e => setCafe({...cafe, openTime: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Closing Time</label>
          <input type="time" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={cafe.closeTime} onChange={e => setCafe({...cafe, closeTime: e.target.value})} />
        </div>
      </div>
      <div className="pt-4 mt-2 border-t border-gray-100 dark:border-gray-700">
        <button className="bg-amber-600 hover:bg-amber-700 transition-colors text-white px-4 py-2 rounded-lg text-sm shadow-sm font-medium">Save General Settings</button>
      </div>
    </div>
  );

  const billingContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-4 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Default GST Charge (%)</label>
          <div className="relative">
            <input type="number" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={billing.gstPercentage} onChange={e => setBilling({...billing, gstPercentage: e.target.value})} />
            <span className="absolute right-3 top-2 text-gray-400 text-sm">%</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-1">This will be automatically applied to all new orders.</p>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Currency</label>
          <select className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" value={billing.currency} onChange={e => setBilling({...billing, currency: e.target.value})}>
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>
      </div>
      <div className="pt-4 mt-2 border-t border-gray-100 dark:border-gray-700">
        <button className="bg-amber-600 hover:bg-amber-700 transition-colors text-white px-4 py-2 rounded-lg text-sm shadow-sm font-medium">Save Billing Settings</button>
      </div>
    </div>
  );

  const tabs = [
    { id: "general", label: <span className="flex items-center gap-2"><Store className="w-4 h-4"/> General Details</span>, content: generalContent },
    { id: "billing", label: <span className="flex items-center gap-2"><ReceiptIndianRupee className="w-4 h-4"/> Billing & Taxes</span>, content: billingContent },
  ];

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">System Settings</h1>
      <Tabs tabs={tabs} defaultTab="general" />
    </div>
  );
}