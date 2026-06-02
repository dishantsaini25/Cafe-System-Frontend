// src/components/admin/Header.js
"use client";

import { useState, useEffect, useRef } from "react";
import { Menu, Sun, Moon, Bell, User, Search, Calendar, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function Header({ setSidebarOpen }) {
  const { theme, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const calendarRef = useRef(null);
  const notificationRef = useRef(null);

  const mockNotifications = [
    { id: 1, text: "New order placed: ORD-1024", time: "2m ago", unread: true },
    { id: 2, text: "Table 4 requested service", time: "10m ago", unread: true },
    { id: 3, text: "Kitchen: Order ORD-1020 is Ready", time: "15m ago", unread: false }
  ];

  // Close calendar and notifications on outside clicks
  useEffect(() => {
    function handleClickOutside(event) {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setShowCalendar(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        {/* Toggle Button for both mobile and desktop */}
        <button
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-150 dark:hover:bg-gray-700 transition-colors"
          title="Toggle Sidebar"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Search Input bar */}
        <div className="relative flex-1 max-w-xs hidden sm:block">
          <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
            <Search className="w-3.5 h-3.5 text-gray-400" />
          </span>
          <input 
            type="text" 
            placeholder="Search orders, bills, menu..." 
            className="w-full pl-8 pr-2.5 py-1 text-xs border border-gray-200 dark:border-gray-700 rounded-sm bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-amber-500" 
          />
        </div>

        <div className="flex items-center gap-2 ml-auto relative">
          {/* Theme toggler */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-150 dark:hover:bg-gray-700 transition-colors"
            title="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Calendar Picker button */}
          <div className="relative" ref={calendarRef}>
            <button 
              onClick={() => { setShowCalendar(!showCalendar); setShowNotifications(false); }}
              className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-150 dark:hover:bg-gray-700 transition-colors flex items-center gap-1 text-[11px] font-semibold"
              title="Filter Date"
            >
              <Calendar className="w-4 h-4" />
              <span className="hidden md:inline">{selectedDate}</span>
            </button>

            {showCalendar && (
              <div className="absolute right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-sm p-3 shadow-lg z-20 w-48 text-xs">
                <div className="flex justify-between items-center mb-2 pb-1 border-b border-gray-150 dark:border-gray-700">
                  <span className="font-bold text-gray-850 dark:text-white">Choose Date</span>
                  <button onClick={() => setShowCalendar(false)}><X className="w-3.5 h-3.5" /></button>
                </div>
                <input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => { setSelectedDate(e.target.value); setShowCalendar(false); }}
                  className="w-full p-1.5 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white rounded-sm text-xs outline-none" 
                />
              </div>
            )}
          </div>

          {/* Notifications Dropdown button */}
          <div className="relative" ref={notificationRef}>
            <button 
              onClick={() => { setShowNotifications(!showNotifications); setShowCalendar(false); }}
              className="p-1.5 rounded-sm text-gray-500 hover:bg-gray-150 dark:hover:bg-gray-700 transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-sm shadow-lg z-20 w-64 overflow-hidden text-xs">
                <div className="p-2 border-b border-gray-150 dark:border-gray-700 bg-gray-50 dark:bg-gray-850/50 flex justify-between items-center">
                  <span className="font-bold text-gray-850 dark:text-white">Notifications</span>
                  <button onClick={() => setShowNotifications(false)}><X className="w-3.5 h-3.5" /></button>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-750 max-h-48 overflow-y-auto">
                  {mockNotifications.map(n => (
                    <div key={n.id} className={`p-2.5 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors ${n.unread ? "bg-amber-50/30 dark:bg-amber-900/10" : ""}`}>
                      <div className="flex justify-between items-start gap-1">
                        <p className="text-[11px] text-gray-700 dark:text-gray-300 leading-tight">{n.text}</p>
                        {n.unread && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1 shrink-0"></span>}
                      </div>
                      <span className="text-[9px] text-gray-400 mt-1 block">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 ml-1 border-l border-gray-200 dark:border-gray-700 pl-2">
            <div className="w-7 h-7 rounded-sm bg-amber-100 dark:bg-amber-900/60 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-amber-700 dark:text-amber-305" />
            </div>
            <span className="text-[11px] font-semibold text-gray-700 dark:text-gray-300 hidden sm:block">
              Admin
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}