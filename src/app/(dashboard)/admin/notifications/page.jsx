"use client";

import { useState, useEffect, useCallback } from "react";
import Tabs from "@/components/ui/Tabs";
import Pagination from "@/components/ui/Pagination";
import { notificationsService } from "@/services/notifications.service";
import { toast } from "react-toastify";
import { Bell, ShieldCheck, Settings, Loader2, CheckCheck, LogIn, LogOut, AlertTriangle, Info, ShoppingBag, UtensilsCrossed, Users, Table2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ── Icon by notification type ─────────────────────────────────────────────────
const TYPE_CONFIG = {
  ORDER_NEW:       { icon: ShoppingBag,      color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20" },
  ORDER_READY:     { icon: CheckCheck,       color: "text-green-600 bg-green-50 dark:bg-green-900/20" },
  INVOICE_GENERATED:{ icon: Info,            color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20" },
  STAFF_CREATED:   { icon: Users,            color: "text-purple-600 bg-purple-50 dark:bg-purple-900/20" },
  ACCOUNT_LOCKED:  { icon: AlertTriangle,    color: "text-red-600 bg-red-50 dark:bg-red-900/20" },
  SYSTEM_ALERT:    { icon: Bell,             color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20" },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs  < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs  / 24);
  return `${days}d ago`;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [alerts,    setAlerts]    = useState([]);
  const [alertsPage, setAlertsPage] = useState(1);
  const [alertsTotal, setAlertsTotal] = useState(0);
  const [loginLogs, setLoginLogs] = useState([]);
  const [logsPage,  setLogsPage]  = useState(1);
  const [logsTotal, setLogsTotal] = useState(0);
  const [notifSettings, setNS]    = useState({ smsEnabled:false, emailEnabled:true, whatsappEnabled:false });
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [testing,   setTesting]   = useState(false);
  const pageSize = 10;

  const fetchAlerts = useCallback(async (p = 1) => {
    try {
      const res = await notificationsService.getAlerts({ page: p, limit: pageSize });
      const list  = res?.data  || res?.alerts || [];
      const total = res?.pagination?.total || list.length;
      setAlerts(list);
      setAlertsTotal(total);
    } catch { toast.error("Failed to load alerts"); }
  }, []);

  const fetchLogs = useCallback(async (p = 1) => {
    try {
      const res = await notificationsService.getLoginLogs({ page: p, limit: pageSize });
      const list  = res?.data || res?.logs || [];
      const total = res?.pagination?.total || list.length;
      setLoginLogs(list);
      setLogsTotal(total);
    } catch { toast.error("Failed to load activity logs"); }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const s = await notificationsService.getSettings();
      if (s) setNS(s);
    } catch {}
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchAlerts(1), fetchLogs(1), fetchSettings()]);
    setLoading(false);
  }, [fetchAlerts, fetchLogs, fetchSettings]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => { fetchAlerts(alertsPage); }, [alertsPage, fetchAlerts]);
  useEffect(() => { fetchLogs(logsPage);    }, [logsPage,    fetchLogs]);

  const handleMarkAllRead = async () => {
    try {
      await notificationsService.markAllRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
      toast.success("All marked as read");
    } catch { toast.error("Failed"); }
  };

  const handleMarkOne = async (id) => {
    try {
      await notificationsService.markRead(id);
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)));
    } catch {}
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
      toast.success("Test notification sent — check the bell icon");
      await fetchAlerts(1);
    } catch { toast.error("Test failed"); }
    finally { setTesting(false); }
  };

  // ── Alerts Tab ──────────────────────────────────────────────────────────────
  const alertsContent = loading ? (
    <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
  ) : (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30">
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          {alerts.filter((a) => !a.isRead).length} unread
        </span>
        <div className="flex items-center gap-3">
          <button onClick={fetchAll} className="text-xs text-gray-500 hover:text-amber-600 transition-colors">Refresh</button>
          {alerts.some((a) => !a.isRead) && (
            <button onClick={handleMarkAllRead} className="text-xs text-amber-600 hover:underline flex items-center gap-1">
              <CheckCheck className="w-3 h-3" /> Mark all read
            </button>
          )}
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="text-center py-16">
          <Bell className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-400">No notifications yet</p>
          <p className="text-xs text-gray-400 mt-1">Activities like logins, orders, and changes will appear here</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
          {alerts.map((alert) => {
            const cfg = TYPE_CONFIG[alert.type] || TYPE_CONFIG.SYSTEM_ALERT;
            const Icon = cfg.icon;
            return (
              <div
                key={alert.id}
                onClick={() => !alert.isRead && handleMarkOne(alert.id)}
                className={`flex gap-3 px-4 py-3 transition-colors cursor-pointer hover:bg-gray-50/80 dark:hover:bg-gray-700/30 ${
                  alert.isRead ? "opacity-70" : "bg-amber-50/20 dark:bg-amber-900/5"
                }`}
              >
                {/* Icon */}
                <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5 ${cfg.color}`}>
                  <Icon className="w-4 h-4" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">{alert.title}</p>
                    {!alert.isRead && <span className="shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-1.5" />}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 leading-relaxed">{alert.message}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{timeAgo(alert.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {alertsTotal > pageSize && (
        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50">
          <Pagination
            currentPage={alertsPage}
            totalPages={Math.ceil(alertsTotal / pageSize)}
            onPageChange={setAlertsPage}
          />
        </div>
      )}
    </div>
  );

  // ── Login Activity Tab ──────────────────────────────────────────────────────
  const loginsContent = loading ? (
    <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
  ) : (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 flex justify-between">
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Login & Logout Activity</span>
        <span className="text-xs text-gray-400">{logsTotal} records</span>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900/50">
            <tr>
              {["Event","User","Role","IP Address","Time","Status"].map((h) => (
                <th key={h} className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {loginLogs.length === 0 ? (
              <tr><td colSpan={6} className="text-center text-xs text-gray-400 py-10">No activity records yet</td></tr>
            ) : loginLogs.map((log, i) => {
              const isLogin   = log.action === "LOGIN";
              const isFailed  = log.action === "LOGIN_FAILED";
              const isLogout  = log.action === "LOGOUT";
              return (
                <tr key={i} className="hover:bg-gray-50/60 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-4 py-2.5">
                    <span className={`flex items-center gap-1.5 text-[11px] font-semibold ${
                      isLogin ? "text-green-700 dark:text-green-400" :
                      isFailed ? "text-red-600 dark:text-red-400" :
                      "text-gray-500 dark:text-gray-400"
                    }`}>
                      {isLogin  && <LogIn  className="w-3.5 h-3.5" />}
                      {isFailed && <AlertTriangle className="w-3.5 h-3.5" />}
                      {isLogout && <LogOut className="w-3.5 h-3.5" />}
                      {isLogin ? "Login" : isFailed ? "Failed Login" : "Logout"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs font-medium text-gray-900 dark:text-gray-200">
                    {log.user?.name || <span className="text-gray-400 italic">Unknown</span>}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">{log.user?.role?.name || "—"}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500 font-mono">{log.ipAddress || "—"}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">
                    <span title={new Date(log.createdAt).toLocaleString()}>{timeAgo(log.createdAt)}</span>
                    <span className="block text-[9px] text-gray-400">{new Date(log.createdAt).toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      isLogin ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" :
                      isFailed ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" :
                      "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                    }`}>
                      {isLogin ? "Success" : isFailed ? "Failed" : "Logged Out"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {logsTotal > pageSize && (
        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50">
          <Pagination
            currentPage={logsPage}
            totalPages={Math.ceil(logsTotal / pageSize)}
            onPageChange={setLogsPage}
          />
        </div>
      )}
    </div>
  );

  // ── Settings Tab ────────────────────────────────────────────────────────────
  const settingsContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 max-w-2xl">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-100 dark:border-gray-700">
        Notification Channels
      </h3>
      <div className="space-y-4">
        {[
          { key: "emailEnabled",    label: "Email Notifications (SMTP)",  desc: "Invoice emails, password resets" },
          { key: "smsEnabled",      label: "SMS Notifications (Twilio)",   desc: "Order ready alerts via SMS" },
          { key: "whatsappEnabled", label: "WhatsApp Notifications",       desc: "Order updates via WhatsApp" },
        ].map(({ key, label, desc }) => (
          <label key={key} className="flex items-start gap-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
            <input
              type="checkbox"
              checked={!!notifSettings[key]}
              onChange={(e) => setNS((p) => ({ ...p, [key]: e.target.checked }))}
              className="w-4 h-4 mt-0.5 text-amber-600 rounded border-gray-300 focus:ring-amber-500"
            />
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{desc}</p>
            </div>
          </label>
        ))}
      </div>
      <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-700 flex gap-3 flex-wrap">
        <button
          onClick={saveSettings} disabled={saving}
          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? "Saving..." : "Save Settings"}
        </button>
        <button
          onClick={sendTest} disabled={testing}
          className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 transition-colors"
        >
          {testing && <Loader2 className="w-4 h-4 animate-spin" />}
          {testing ? "Sending..." : "Send Test Notification"}
        </button>
      </div>
    </div>
  );

  const isAdmin = user?.isSystem || ["Super Admin", "Manager"].includes(user?.roleName || user?.role);

  const tabs = [
    {
      id: "alerts",
      label: (
        <span className="flex items-center gap-1.5">
          <Bell className="w-4 h-4" />
          Alerts
          {alerts.filter((a) => !a.isRead).length > 0 && (
            <span className="ml-1 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
              {alerts.filter((a) => !a.isRead).length}
            </span>
          )}
        </span>
      ),
      content: alertsContent,
    },
    ...(isAdmin ? [{
      id: "logins",
      label: <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> Login Activity</span>,
      content: loginsContent,
    }] : []),
    ...(isAdmin ? [{
      id: "settings",
      label: <span className="flex items-center gap-1.5"><Settings className="w-4 h-4" /> Settings</span>,
      content: settingsContent,
    }] : []),
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Notifications & Activity</h1>
        <button onClick={fetchAll} className="text-xs text-amber-600 hover:underline">Refresh</button>
      </div>
      <Tabs tabs={tabs} defaultTab="alerts" />
    </div>
  );
}
