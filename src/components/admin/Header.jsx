"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, Sun, Moon, Bell, User, Search, X, LogOut, Loader2, ShoppingBag, CheckCheck, AlertTriangle } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth }  from "@/context/AuthContext";
import { notificationsService } from "@/services/notifications.service";
import { toast } from "react-toastify";
import io from "socket.io-client";
import Cookies from "js-cookie";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1")
  .replace("/api/v1", "");

/* notification type → icon + colour */
const TYPE_CFG = {
  ORDER_NEW:    { icon: ShoppingBag, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20", toast: "🛍" },
  ORDER_READY:  { icon: CheckCheck,  color: "text-green-600 bg-green-50 dark:bg-green-900/20", toast: "✅" },
  ACCOUNT_LOCKED:{ icon: AlertTriangle, color: "text-red-600 bg-red-50 dark:bg-red-900/20", toast: "🔒" },
  SYSTEM_ALERT: { icon: Bell,        color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20", toast: "📢" },
};

function timeAgo(d) {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff/60000);
  if (m < 1)  return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m/60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h/24)}d ago`;
}

export default function Header({ setSidebarOpen }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout }       = useAuth();

  const [showNotifs,    setShowNotifs]    = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loggingOut,    setLoggingOut]    = useState(false);
  const notifRef = useRef(null);
  const socketRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  /* ── load initial notifications ── */
  const loadNotifs = useCallback(async () => {
    try {
      const data = await notificationsService.getRecent();
      setNotifications(Array.isArray(data) ? data : []);
    } catch {}
  }, []);

  useEffect(() => { loadNotifs(); }, [loadNotifs]);

  /* ── Socket.io — real-time popup ── */
  useEffect(() => {
    const token = Cookies.get("accessToken");
    if (!token) return;

    const socket = io(`${API_BASE}/admin`, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    /* new order from customer QR scan */
    socket.on("order:new", (order) => {
      const msg = `New order — Table ${order.table?.number || "?"} · ₹${Number(order.total||0).toFixed(0)}`;

      /* browser notification if page is in bg */
      if (document.hidden && "Notification" in window && Notification.permission === "granted") {
        new Notification("🛍 New Order", { body: msg, icon: "/favicon.ico" });
      }

      /* in-app toast */
      toast.info(msg, {
        icon: "🛍",
        autoClose: 6000,
        position: "top-right",
        toastId: `order-${order.id || Date.now()}`,
      });

      /* prepend to dropdown list */
      setNotifications(prev => [{
        id: `rt-${Date.now()}`,
        type: "ORDER_NEW",
        title: `New Order — Table ${order.table?.number || "?"}`,
        message: msg,
        isRead: false,
        createdAt: new Date().toISOString(),
      }, ...prev].slice(0, 30));
    });

    /* order status updates */
    socket.on("order:ready", (order) => {
      const msg = `Order ready — Table ${order.table?.number || "?"}`;
      toast.success(msg, { icon:"✅", autoClose:5000, position:"top-right" });
      setNotifications(prev => [{
        id:`rt-${Date.now()}`, type:"ORDER_READY",
        title:"Order Ready", message:msg, isRead:false, createdAt:new Date().toISOString(),
      }, ...prev].slice(0,30));
    });

    socket.on("order:confirmed", () => { /* silent */ });

    /* dashboard updates */
    socket.on("dashboard:update", () => { /* handled by dashboard page */ });

    socket.on("connect_error", () => { /* silent — no-op */ });

    return () => { socket.disconnect(); };
  }, []);

  /* ── close dropdown on outside click ── */
  useEffect(() => {
    const fn = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationsService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead:true })));
    } catch {}
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try { await logout(); toast.success("Logged out"); }
    catch { toast.error("Logout failed"); }
    finally { setLoggingOut(false); }
  };

  return (
    <header className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-4">

        {/* Sidebar toggle */}
        <button onClick={() => setSidebarOpen(p => !p)}
          className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          <Menu className="w-4 h-4" />
        </button>

        {/* Search */}
        <div className="relative flex-1 max-w-xs hidden sm:block">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input type="text" placeholder="Search orders, bills, menu…"
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-sm bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-amber-500" />
        </div>

        <div className="flex items-center gap-1.5 ml-auto">

          {/* Theme */}
          <button onClick={toggleTheme}
            className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications bell */}
          <div className="relative" ref={notifRef}>
            <button onClick={() => setShowNotifs(s => !s)}
              className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors relative">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full text-[8px] font-black flex items-center justify-center ring-1 ring-white dark:ring-gray-800">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* dropdown */}
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-2xl z-20 overflow-hidden text-xs">
                <div className="flex items-center justify-between px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700">
                  <span className="font-bold text-gray-800 dark:text-white">
                    Notifications {unreadCount > 0 && <span className="ml-1 bg-red-500 text-white px-1.5 py-0.5 rounded-full text-[9px]">{unreadCount}</span>}
                  </span>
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

                <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/50">
                  {notifications.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">
                      <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p>No notifications yet</p>
                    </div>
                  ) : notifications.map(n => {
                    const cfg  = TYPE_CFG[n.type] || TYPE_CFG.SYSTEM_ALERT;
                    const Icon = cfg.icon;
                    return (
                      <div key={n.id}
                        className={`flex gap-2.5 px-3 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors ${n.isRead ? "opacity-70" : "bg-amber-50/30 dark:bg-amber-900/5"}`}>
                        <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${cfg.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <p className="text-[11px] font-semibold text-gray-800 dark:text-gray-200 leading-tight">{n.title}</p>
                            {!n.isRead && <span className="shrink-0 w-1.5 h-1.5 bg-blue-500 rounded-full mt-1" />}
                          </div>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed line-clamp-2">{n.message}</p>
                          <p className="text-[9px] text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="px-3 py-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 text-center">
                  <a href="/admin/notifications" className="text-[10px] text-amber-600 hover:underline">
                    View all notifications →
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* User + logout */}
          <div className="flex items-center gap-1.5 border-l border-gray-200 dark:border-gray-700 pl-2 ml-1">
            <div className="w-7 h-7 rounded-sm bg-amber-100 dark:bg-amber-900/60 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
            </div>
            <div className="hidden sm:block">
              <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-300 leading-none">{user?.name||"Admin"}</p>
              <p className="text-[9px] text-gray-400 leading-none mt-0.5">{user?.roleName||user?.role||""}</p>
            </div>
            <button onClick={handleLogout} disabled={loggingOut} title="Logout"
              className="p-1.5 ml-1 rounded-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
              {loggingOut ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
