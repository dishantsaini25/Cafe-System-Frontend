"use client";

import { useState, useEffect, useRef } from "react";
import { Menu, Sun, Moon, Bell, User, Search, Calendar, X, LogOut, Loader2 } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { notificationsService } from "@/services/notifications.service";
import { toast } from "react-toastify";

export default function Header({ setSidebarOpen }) {
  const { theme, toggleTheme }   = useTheme();
  const { user, logout }         = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loggingOut, setLoggingOut] = useState(false);
  const notifRef = useRef(null);

  // Load recent notifications
  useEffect(() => {
    notificationsService.getRecent()
      .then(setNotifications)
      .catch(() => {});
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    try {
      await notificationsService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Logged out successfully");
    } catch {
      toast.error("Logout failed");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        {/* Sidebar toggle */}
        <button
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Search */}
        <div className="relative flex-1 max-w-xs hidden sm:block">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search orders, bills, menu..."
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-sm bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors relative"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full ring-1 ring-white dark:ring-gray-800" />
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-sm shadow-xl z-20 overflow-hidden text-xs">
                <div className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700">
                  <span className="font-bold text-gray-800 dark:text-white">Notifications</span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} className="text-[10px] text-amber-600 hover:underline">
                        Mark all read
                      </button>
                    )}
                    <button onClick={() => setShowNotifs(false)}>
                      <X className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                  </div>
                </div>

                <div className="max-h-56 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
                  {notifications.length === 0 ? (
                    <p className="text-center text-gray-400 py-6">No notifications</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`px-3 py-2.5 transition-colors ${n.isRead ? "" : "bg-amber-50/40 dark:bg-amber-900/10"}`}
                      >
                        <div className="flex justify-between items-start gap-1">
                          <p className="text-[11px] text-gray-700 dark:text-gray-300 leading-tight">{n.message}</p>
                          {!n.isRead && <span className="shrink-0 w-1.5 h-1.5 bg-blue-500 rounded-full mt-1" />}
                        </div>
                        <span className="text-[9px] text-gray-400 mt-0.5 block">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User + Logout */}
          <div className="flex items-center gap-1.5 border-l border-gray-200 dark:border-gray-700 pl-2 ml-1">
            <div className="w-7 h-7 rounded-sm bg-amber-100 dark:bg-amber-900/60 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
            </div>
            <div className="hidden sm:block">
              <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-300 leading-none">{user?.name || "Admin"}</p>
              <p className="text-[9px] text-gray-400 leading-none mt-0.5">{user?.roleName || user?.role || ""}</p>
            </div>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              title="Logout"
              className="p-1.5 ml-1 rounded-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              {loggingOut ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
