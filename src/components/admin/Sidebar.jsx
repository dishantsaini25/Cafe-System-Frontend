"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, ShoppingCart, UtensilsCrossed, Table2,
  ReceiptText, FileText, Users, ChefHat, BarChart3, Printer,
  BellRing, Settings, ShieldCheck, LogOut, Loader2, Star, TrendingUp, MapPin,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { toast } from "react-toastify";

/**
 * Each nav item declares which permission (module + action) is required to see it.
 * `permission: null` means visible to everyone who is authenticated (e.g. Dashboard).
 * Super Admin (isSystem=true) always sees everything.
 */
const NAV_ITEMS = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    permission: null, // always visible
  },
  {
    name: "Orders",
    href: "/admin/orders",
    icon: ShoppingCart,
    permission: { module: "ORDERS", action: "VIEW" },
  },
  {
    name: "Menu",
    href: "/admin/menu",
    icon: UtensilsCrossed,
    permission: { module: "MENU", action: "VIEW" },
  },
  {
    name: "Tables",
    href: "/admin/tables",
    icon: Table2,
    permission: { module: "TABLES", action: "VIEW" },
  },
  {
    name: "Billing",
    href: "/admin/billing",
    icon: ReceiptText,
    permission: { module: "BILLING", action: "VIEW" },
  },
  {
    name: "Invoices",
    href: "/admin/invoices",
    icon: FileText,
    permission: { module: "INVOICES", action: "VIEW" },
  },
  {
    name: "Staff",
    href: "/admin/staff",
    icon: Users,
    permission: { module: "STAFF", action: "VIEW" },
  },
  {
    name: "Kitchen",
    href: "/admin/kitchen",
    icon: ChefHat,
    permission: { module: "KITCHEN", action: "VIEW" },
  },
  {
    name: "Reports",
    href: "/admin/reports",
    icon: BarChart3,
    permission: { module: "REPORTS", action: "VIEW" },
  },
  {
    name: "Print",
    href: "/admin/print",
    icon: Printer,
    permission: { module: "PRINT", action: "VIEW" },
  },
  {
    name: "Notifications",
    href: "/admin/notifications",
    icon: BellRing,
    permission: { module: "NOTIFICATIONS", action: "VIEW" },
  },
  {
    name: "Heatmap",
    href: "/admin/heatmap",
    icon: MapPin,
    permission: { module: "TABLES", action: "VIEW" },
  },
  {
    name: "Growth",
    href: "/admin/growth",
    icon: TrendingUp,
    permission: { module: "MENU", action: "VIEW" },
  },
  {
    name: "Reviews",
    href: "/admin/reviews",
    icon: Star,
    permission: { module: "REVIEWS", action: "VIEW" },
  },
  {
    name: "Settings",
    href: "/admin/settings",
    icon: Settings,
    permission: { module: "SETTINGS", action: "VIEW" },
  },
  {
    name: "Roles",
    href: "/admin/roles",
    icon: ShieldCheck,
    permission: { module: "ROLES", action: "VIEW" },
  },
];

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const pathname               = usePathname();
  const { user, logout, hasPermission } = useAuth();
  const [loggingOut, setLoggingOut]     = useState(false);

  // Filter nav items based on user permissions
  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!item.permission) return true;              // always visible
    if (user?.isSystem) return true;               // super admin sees all
    return hasPermission(item.permission.module, item.permission.action);
  });

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Logged out");
    } catch {
      toast.error("Logout failed");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-30 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-200 ease-in-out ${
          sidebarOpen
            ? "translate-x-0 w-64"
            : "lg:translate-x-0 -translate-x-full lg:w-16"
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo */}
          <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex items-center h-[61px] shrink-0">
            {sidebarOpen ? (
              <h1 className="text-base font-bold text-gray-900 dark:text-white truncate">
                Cafe<span className="text-amber-600">Admin</span>
              </h1>
            ) : (
              <h1 className="text-xs font-black text-amber-600 mx-auto">C</h1>
            )}
          </div>

          {/* Role badge — only when sidebar is open */}
          {sidebarOpen && user && (
            <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">{user.name}</p>
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium truncate">{user.roleName || user.role}</p>
                </div>
              </div>
            </div>
          )}

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto py-3 px-2">
            <ul className="space-y-0.5">
              {visibleItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (window.innerWidth < 1024) setSidebarOpen(false);
                      }}
                      className={`flex items-center rounded-sm text-xs font-semibold transition-colors ${
                        sidebarOpen ? "gap-3 px-3 py-2" : "justify-center p-2"
                      } ${
                        isActive
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                          : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700/60"
                      }`}
                      title={!sidebarOpen ? item.name : undefined}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      {sidebarOpen && <span className="truncate">{item.name}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-700 shrink-0">
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className={`flex items-center text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 rounded-sm w-full transition-colors disabled:opacity-60 ${
                sidebarOpen ? "gap-3 px-3 py-2" : "justify-center p-2"
              }`}
              title={!sidebarOpen ? "Logout" : undefined}
            >
              {loggingOut
                ? <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                : <LogOut className="w-4 h-4 shrink-0" />}
              {sidebarOpen && <span>{loggingOut ? "Logging out..." : "Logout"}</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
