// src/app/admin/staff/page.js
"use client";

import { useState } from "react";
import DataTable from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";

const staffList = [
  { id: 1, name: "Rahul Sharma", role: "Manager", email: "rahul@cafe.com", dutyTime: "09:00 AM - 05:00 PM", active: true },
  { id: 2, name: "Priya Singh", role: "Cashier", email: "priya@cafe.com", dutyTime: "11:00 AM - 07:00 PM", active: true },
];

export default function StaffPage() {
  const [staff, setStaff] = useState(staffList);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const openDrawer = (person = null) => {
    setSelectedStaff(person);
    setShowPassword(false);
    setDrawerOpen(true);
  };

  const saveStaff = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newStaff = {
      id: selectedStaff?.id || Date.now(),
      name: formData.get("name"),
      email: formData.get("email"),
      role: formData.get("role"),
      dutyTime: formData.get("dutyTime"),
      active: true,
    };
    if (selectedStaff) {
      setStaff(staff.map(s => s.id === selectedStaff.id ? newStaff : s));
    } else {
      setStaff([newStaff, ...staff]);
    }
    setDrawerOpen(false);
  };

  const columns = [
    { key: "name", label: "Name", render: (v) => <span className="font-medium text-gray-900 dark:text-white">{v}</span> },
    { key: "role", label: "Assigned Role", render: (v) => <span className="text-amber-600 dark:text-amber-500 font-semibold text-[11px] uppercase bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-sm">{v}</span> },
    { key: "email", label: "Email" },
    { key: "dutyTime", label: "Duty Time" },
    { key: "active", label: "Status", render: (v) => <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-semibold ${v ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500'}`}>{v ? "Active" : "Inactive"}</span> },
  ];
  
  const actions = (person) => (
    <>
      <button onClick={(e) => { e.stopPropagation(); openDrawer(person); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" /></button>
      <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" /></button>
    </>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Staff Management</h1>
        <button onClick={() => openDrawer()} className="bg-amber-600 hover:bg-amber-700 transition-colors text-white px-3 py-1.5 rounded-sm text-sm flex items-center gap-1 shadow-sm"><Plus className="w-4 h-4 inline"/> Add Staff</button>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-sm shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable columns={columns} data={staff} actions={actions} onRowClick={(person) => openDrawer(person)} />
      </div>
      
      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title={selectedStaff ? "Edit Staff Profile" : "Add New Staff"}>
        <form onSubmit={saveStaff} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
            <input name="name" defaultValue={selectedStaff?.name} placeholder="e.g. John Doe" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
            <input name="email" type="email" defaultValue={selectedStaff?.email} placeholder="e.g. john@cafe.com" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
            <div className="relative">
              <input name="password" type={showPassword ? "text" : "password"} placeholder={selectedStaff ? "Leave blank to keep unchanged" : "Create a password"} className="w-full p-2 pr-10 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required={!selectedStaff} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Assign Role</label>
              <select name="role" defaultValue={selectedStaff?.role || "Cashier"} className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all">
                <option value="Manager">Manager</option>
                <option value="Cashier">Cashier</option>
                <option value="Chef">Chef</option>
                <option value="Waiter">Waiter</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Duty Time</label>
              <input name="dutyTime" defaultValue={selectedStaff?.dutyTime} placeholder="e.g. 09:00 AM - 05:00 PM" className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
            </div>
          </div>
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm">Save Staff</button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}