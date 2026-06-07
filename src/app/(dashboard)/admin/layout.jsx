"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/admin/Sidebar";
import Header from "@/components/admin/Header";
import { ThemeProvider } from "@/context/ThemeContext";
import AuthGuard from "@/components/admin/AuthGuard";
import { startKeepAlive, stopKeepAlive } from "@/lib/keepAlive";

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const handleResize = () => setSidebarOpen(window.innerWidth >= 1024);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Keep Render backend awake
  useEffect(() => {
    startKeepAlive();
    return () => stopKeepAlive();
  }, []);

  // Request browser notification permission for real-time order alerts
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      // small delay so it doesn't feel intrusive
      const t = setTimeout(() => Notification.requestPermission(), 3000);
      return () => clearTimeout(t);
    }
  }, []);

  return (
    <AuthGuard>
      <ThemeProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
          <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <div className={`flex flex-col min-h-screen transition-all duration-200 ${sidebarOpen ? "lg:pl-64" : "lg:pl-16"}`}>
            <Header setSidebarOpen={setSidebarOpen} />
            <main className="flex-1 p-4 md:p-6 overflow-x-auto">
              {children}
            </main>
          </div>
        </div>
      </ThemeProvider>
    </AuthGuard>
  );
}
