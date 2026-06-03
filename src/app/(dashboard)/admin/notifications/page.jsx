"use client";

import { useState, useEffect, useCallback } from "react";
import Tabs from "@/components/ui/Tabs";
import { notificationsService } from "@/services/notifications.service";
import { toast } from "react-toastify";
import { Bell, ShieldCheck, Settings, Loader2, CheckCheck } from "lucide-react";

export default function NotificationsPage() {
  const [alerts, setAlerts]         = useState([]);
  const [loginLogs, setLogs]        = useState([]);
  const [notifSettings, setNSettings] = useState({ smsEnabled:false, emailEnabled:true, whatsappEnabled:false });
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [testing, setTesting]       = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [a, l, s] = await Promise.all([
        notificationsService.getAlerts(),
        notificationsService.getLoginLogs({}),
        notificationsService.getSettings(),
      ]);
      setAlerts(Array.isArray(a) ? a : a?.alerts || []);
      setLogs(Array.isArray(l) ? l : l?.data || []);
      if (s) setNSettings(s);
    } catch { toast.error("Failed to load notifications"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleMarkAllRead = async () => {
    try {
      await notificationsService.markAllRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
      toast.success("All marked as read");
    } catch { toast.error("Failed to mark read"); }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      await notificationsService.updateSettings(notifSettings);
      toast.success("Notification settings saved");
    } catch { toast.error("Save failed"); }
    finally { setSaving(false); }
  };

  const sendTest = async () => {
    setTesting(true);
    try {
      await notificationsService.sendTest();
      toast.success("Test notification sent");
    } catch { toast.error("Test failed"); }
    finally { setTesting(false); }
  };

  const alertsContent = loading ? (
    <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
  ) : (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
      {alerts.length > 0 && (
        <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700 flex justify-end">
          <button onClick={handleMarkAllRead} className="text-xs text-amber-600 hover:underline flex items-center gap-1"><CheckCheck className="w-3.5 h-3.5" /> Mark all read</button>
        </div>
      )}
      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {alerts.length === 0 ? (
          <p className="text-center text-xs text-gray-400 py-10">No system alerts</p>
        ) : alerts.map((alert) => (
          <div key={alert.id} className={`p-4 flex items-start gap-3 transition-colors ${alert.isRead ? "" : "bg-amber-50/30 dark:bg-amber-900/10"}`}>
            <Bell className={`w-4 h-4 mt-0.5 shrink-0 ${alert.isRead ? "text-gray-400" : "text-amber-500"}`} />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{alert.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{alert.message}</p>
              <p className="text-[10px] text-gray-400 mt-1">{new Date(alert.createdAt).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const loginsContent = loading ? (
    <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
  ) : (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>{["User","Role","IP Address","Time","Status"].map((h) => (
            <th key={h} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
          ))}</tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {loginLogs.length === 0 ? (
            <tr><td colSpan={5} className="text-center text-xs text-gray-400 py-8">No login records</td></tr>
          ) : loginLogs.map((log, i) => (
            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <td className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-gray-300">{log.user?.name || "Unknown"}</td>
              <td className="px-4 py-2 text-xs text-gray-500">{log.user?.role?.name || "—"}</td>
              <td className="px-4 py-2 text-xs text-gray-500 font-mono">{log.ipAddress || "—"}</td>
              <td className="px-4 py-2 text-xs text-gray-500">{new Date(log.createdAt).toLocaleString()}</td>
              <td className="px-4 py-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${log.action === "LOGIN" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500"}`}>
                  {log.action === "LOGIN" ? "Success" : "Failed"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const settingsContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 max-w-2xl">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-100 dark:border-gray-700">Notification Channels</h3>
      <div className="space-y-4">
        {[
          { key: "smsEnabled",       label: "Enable SMS (Twilio)" },
          { key: "emailEnabled",     label: "Enable Email (SMTP)" },
          { key: "whatsappEnabled",  label: "Enable WhatsApp" },
        ].map(({ key, label }) => (
          <label key={key} className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={!!notifSettings[key]} onChange={(e) => setNSettings((p) => ({ ...p, [key]: e.target.checked }))}
              className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" />
            <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
          </label>
        ))}
      </div>
      <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-700 flex gap-3">
        <button onClick={saveSettings} disabled={saving} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}{saving ? "Saving..." : "Save Settings"}
        </button>
        <button onClick={sendTest} disabled={testing} className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
          {testing && <Loader2 className="w-4 h-4 animate-spin" />}{testing ? "Sending..." : "Send Test"}
        </button>
      </div>
    </div>
  );

  const tabs = [
    { id:"alerts",   label: <span className="flex items-center gap-1.5"><Bell className="w-4 h-4"/>System Alerts</span>,   content: alertsContent },
    { id:"logins",   label: <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4"/>Login Activity</span>, content: loginsContent },
    { id:"settings", label: <span className="flex items-center gap-1.5"><Settings className="w-4 h-4"/>Settings</span>,  content: settingsContent },
  ];

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Notifications & Logs</h1>
      <Tabs tabs={tabs} defaultTab="alerts" />
    </div>
  );
}
