"use client";

import { useState, useEffect, useCallback } from "react";
import Tabs from "@/components/ui/Tabs";
import { settingsService } from "@/services/settings.service";
import { toast } from "react-toastify";
import { Store, ReceiptIndianRupee, Loader2 } from "lucide-react";

const inputCls = "w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all";
const labelCls = "block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1";

export default function SettingsPage() {
  const [cafe, setCafe]       = useState(null);
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingCafe, setSavingCafe]     = useState(false);
  const [savingBilling, setSavingBilling] = useState(false);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const [c, b] = await Promise.all([settingsService.getCafe(), settingsService.getBilling()]);
      setCafe(c);
      setBilling(b);
    } catch { toast.error("Failed to load settings"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const saveCafe = async (e) => {
    e.preventDefault();
    setSavingCafe(true);
    try {
      const updated = await settingsService.updateCafe(cafe);
      setCafe(updated);
      toast.success("General settings saved");
    } catch (err) { toast.error(err.response?.data?.message || "Save failed"); }
    finally { setSavingCafe(false); }
  };

  const saveBilling = async (e) => {
    e.preventDefault();
    setSavingBilling(true);
    try {
      const updated = await settingsService.updateBilling({ ...billing, gstPercentage: Number(billing.gstPercentage) });
      setBilling(updated);
      toast.success("Billing settings saved");
    } catch (err) { toast.error(err.response?.data?.message || "Save failed"); }
    finally { setSavingBilling(false); }
  };

  if (loading || !cafe || !billing) {
    return <div className="flex justify-center items-center h-48"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>;
  }

  const generalTab = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 max-w-2xl">
      <form onSubmit={saveCafe} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className={labelCls}>Cafe Name</label><input className={inputCls} value={cafe.name||""} onChange={(e) => setCafe({...cafe, name:e.target.value})} required /></div>
          <div><label className={labelCls}>GSTIN</label><input className={inputCls} value={cafe.gstin||""} onChange={(e) => setCafe({...cafe, gstin:e.target.value})} placeholder="22AAAAA0000A1Z5" /></div>
          <div><label className={labelCls}>Email Address</label><input type="email" className={inputCls} value={cafe.email||""} onChange={(e) => setCafe({...cafe, email:e.target.value})} required /></div>
          <div><label className={labelCls}>Contact Number</label><input className={inputCls} value={cafe.phone||""} onChange={(e) => setCafe({...cafe, phone:e.target.value})} required /></div>
          <div className="md:col-span-2"><label className={labelCls}>Full Address</label><textarea rows={2} className={inputCls} value={cafe.address||""} onChange={(e) => setCafe({...cafe, address:e.target.value})} /></div>
          <div><label className={labelCls}>Opening Time</label><input type="time" className={inputCls} value={cafe.openTime||"08:00"} onChange={(e) => setCafe({...cafe, openTime:e.target.value})} /></div>
          <div><label className={labelCls}>Closing Time</label><input type="time" className={inputCls} value={cafe.closeTime||"22:00"} onChange={(e) => setCafe({...cafe, closeTime:e.target.value})} /></div>
        </div>
        <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
          <button type="submit" disabled={savingCafe} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
            {savingCafe && <Loader2 className="w-4 h-4 animate-spin" />}{savingCafe ? "Saving..." : "Save General Settings"}
          </button>
        </div>
      </form>
    </div>
  );

  const billingTab = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 max-w-2xl">
      <form onSubmit={saveBilling} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Default GST (%)</label>
            <div className="relative">
              <input type="number" min="0" max="28" step="0.5" className={inputCls} value={billing.gstPercentage||5} onChange={(e) => setBilling({...billing, gstPercentage:e.target.value})} />
              <span className="absolute right-3 top-2.5 text-gray-400 text-sm">%</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1">Applied to all new orders (CGST + SGST split equally)</p>
          </div>
          <div>
            <label className={labelCls}>Currency</label>
            <select className={inputCls} value={billing.currency||"INR"} onChange={(e) => setBilling({...billing, currency:e.target.value})}>
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Service Charge (%)</label>
            <input type="number" min="0" max="30" step="0.5" className={inputCls} value={billing.serviceChargePercentage||0} onChange={(e) => setBilling({...billing, serviceChargePercentage:e.target.value})} />
          </div>
        </div>
        <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
          <button type="submit" disabled={savingBilling} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
            {savingBilling && <Loader2 className="w-4 h-4 animate-spin" />}{savingBilling ? "Saving..." : "Save Billing Settings"}
          </button>
        </div>
      </form>
    </div>
  );

  const tabs = [
    { id:"general", label:<span className="flex items-center gap-2"><Store className="w-4 h-4"/>General Details</span>,     content: generalTab },
    { id:"billing", label:<span className="flex items-center gap-2"><ReceiptIndianRupee className="w-4 h-4"/>Billing & Taxes</span>, content: billingTab },
  ];

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">System Settings</h1>
      <Tabs tabs={tabs} defaultTab="general" />
    </div>
  );
}
