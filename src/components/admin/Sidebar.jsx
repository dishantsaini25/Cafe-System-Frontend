// src/components/admin/Sidebar.js
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  UtensilsCrossed,
  Table2,
  ReceiptText,
  FileText,
  Users,
  ChefHat,
  BarChart3,
  Printer,
  BellRing,
  Settings,
  ShieldCheck,
  LogOut,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Menu", href: "/admin/menu", icon: UtensilsCrossed },
  { name: "Tables", href: "/admin/tables", icon: Table2 },
  { name: "Billing", href: "/admin/billing", icon: ReceiptText },
  { name: "Invoices", href: "/admin/invoices", icon: FileText },
  { name: "Staff", href: "/admin/staff", icon: Users },
  { name: "Kitchen", href: "/admin/kitchen", icon: ChefHat },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
  { name: "Print", href: "/admin/print", icon: Printer },
  { name: "Notifications", href: "/admin/notifications", icon: BellRing },
  { name: "Settings", href: "/admin/settings", icon: Settings },
  { name: "Roles", href: "/admin/roles", icon: ShieldCheck },
];

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar: w-64 when open, w-16 when closed on desktop */}
      <aside
        className={`fixed top-0 left-0 z-35 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-all duration-200 ease-in-out ${
          sidebarOpen 
            ? "translate-x-0 w-64" 
            : "lg:translate-x-0 -translate-x-full lg:w-16"
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between h-[61px] shrink-0">
            {sidebarOpen ? (
              <h1 className="text-base font-bold text-gray-850 dark:text-white truncate">
                Cafe<span className="text-amber-600">Admin</span>
              </h1>
            ) : (
              <h1 className="text-xs font-black text-amber-600 mx-auto">
                C
              </h1>
            )}
          </div>

          {/* Nav Items */}
          <nav className="flex-1 overflow-y-auto py-3 px-2">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (window.innerWidth < 1024) {
                          setSidebarOpen(false);
                        }
                      }}
                      className={`flex items-center rounded-sm text-xs font-semibold transition-colors ${
                        sidebarOpen ? "gap-3 px-3 py-2" : "justify-center p-2"
                      } ${
                        isActive
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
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

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-700 shrink-0">
            <button 
              className={`flex items-center text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 rounded-sm w-full ${
                sidebarOpen ? "gap-3 px-3 py-2" : "justify-center p-2"
              }`}
              title={!sidebarOpen ? "Logout" : undefined}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}