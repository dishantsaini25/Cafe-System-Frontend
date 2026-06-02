// src/app/admin/notifications/page.js
"use client";

import Tabs from "@/components/ui/Tabs";
import { Bell, ShieldCheck, Settings } from "lucide-react";

const mockAlerts = [
  { id: 1, type: "order", message: "New bulk order #ORD-1025 received.", time: "10 mins ago" },
  { id: 2, type: "inventory", message: "Low stock alert: Coffee Beans (under 20kg).", time: "1 hour ago" },
  { id: 3, type: "system", message: "System backup completed successfully.", time: "2 hours ago" },
];

const mockLogins = [
  { id: 1, user: "Rahul Sharma", role: "Manager", ip: "192.168.1.105", time: "Today, 08:45 AM", status: "Success" },
  { id: 2, user: "Priya Singh", role: "Cashier", ip: "192.168.1.106", time: "Today, 10:30 AM", status: "Success" },
  { id: 3, user: "Unknown", role: "-", ip: "203.0.113.42", time: "Yesterday, 11:20 PM", status: "Failed" },
];

export default function NotificationsPage() {
  
  const alertsContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
      {mockAlerts.map(alert => (
        <div key={alert.id} className="p-4 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
          <div className="mt-0.5"><Bell className="w-5 h-5 text-amber-500" /></div>
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{alert.message}</p>
            <p className="text-xs text-gray-500 mt-1">{alert.time}</p>
          </div>
        </div>
      ))}
    </div>
  );

  const loginsContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP Address</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {mockLogins.map(login => (
            <tr key={login.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-300 font-medium">{login.user}</td>
              <td className="px-4 py-2 text-xs text-gray-500">{login.role}</td>
              <td className="px-4 py-2 text-xs text-gray-500 font-mono">{login.ip}</td>
              <td className="px-4 py-2 text-xs text-gray-500">{login.time}</td>
              <td className="px-4 py-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-semibold ${login.status === "Success" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500"}`}>{login.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const settingsContent = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-4 max-w-2xl">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">Notification Channels</h3>
      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" /> 
        <span className="text-sm text-gray-700 dark:text-gray-300">Enable SMS (Twilio)</span>
      </label>
      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" defaultChecked className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" /> 
        <span className="text-sm text-gray-700 dark:text-gray-300">Enable Email (SMTP)</span>
      </label>
      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" /> 
        <span className="text-sm text-gray-700 dark:text-gray-300">Enable WhatsApp</span>
      </label>
      <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-700">
        <button className="bg-amber-600 hover:bg-amber-700 transition-colors text-white px-4 py-2 rounded-lg text-sm shadow-sm font-medium">Test Notification</button>
      </div>
    </div>
  );

  const tabs = [
    { id: "alerts", label: <span className="flex items-center gap-2"><Bell className="w-4 h-4"/> System Alerts</span>, content: alertsContent },
    { id: "logins", label: <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Login Activity</span>, content: loginsContent },
    { id: "settings", label: <span className="flex items-center gap-2"><Settings className="w-4 h-4"/> Settings</span>, content: settingsContent },
  ];

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Notifications & Logs</h1>
      <Tabs tabs={tabs} defaultTab="alerts" />
    </div>
  );
}