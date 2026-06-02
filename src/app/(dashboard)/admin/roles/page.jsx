// src/app/admin/roles/page.js
"use client";

import { useState } from "react";
import DataTable from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { Shield, Plus, Edit, Trash2 } from "lucide-react";

const allPermissions = [
  "View Dashboard", "Manage Menu", "Manage Tables", 
  "Process Orders", "View Billing", "Manage Staff",
  "View Reports", "Configure System"
];

const predefinedRoles = ["Super Admin", "Manager", "Cashier", "Chef", "Waiter", "Kitchen Staff", "Delivery Boy"];

const mockRoles = [
  { id: 1, name: "Manager", permissions: [...allPermissions] },
  { id: 2, name: "Cashier", permissions: ["View Dashboard", "Process Orders", "View Billing"] },
  { id: 3, name: "Kitchen Staff", permissions: ["Process Orders"] },
];

export default function RolesPage() {
  const [roles, setRoles] = useState(mockRoles);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  const openDrawer = (role = null) => {
    setSelectedRole(role);
    setDrawerOpen(true);
  };

  const saveRole = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newPermissions = allPermissions.filter(p => formData.get(`perm_${p}`) === "on");
    
    const newRole = {
      id: selectedRole?.id || Date.now(),
      name: formData.get("name"),
      permissions: newPermissions
    };

    if (selectedRole) {
      setRoles(roles.map(r => r.id === selectedRole.id ? newRole : r));
    } else {
      setRoles([...roles, newRole]);
    }
    setDrawerOpen(false);
  };

  const deleteRole = (id) => {
    if (confirm("Are you sure you want to delete this role?")) {
      setRoles(roles.filter(r => r.id !== id));
    }
  };

  const columns = [
    { key: "name", label: "Role Name", render: (v) => <span className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><Shield className="w-4 h-4 text-amber-500" /> {v}</span> },
    { key: "permissions", label: "Assigned Permissions", render: (perms) => (
      <div className="flex flex-wrap gap-1 max-w-[400px]">
        {perms.length === allPermissions.length ? (
           <span className="text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-500 px-2 py-0.5 rounded-sm font-medium">Full Access</span>
        ) : (
          perms.slice(0, 3).map((p, idx) => (
            <span key={idx} className="text-[10px] bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-sm">{p}</span>
          ))
        )}
        {perms.length > 3 && perms.length !== allPermissions.length && <span className="text-[10px] text-gray-500">+{perms.length - 3} more</span>}
      </div>
    )}
  ];

  const actions = (role) => (
    <>
      <button onClick={(e) => { e.stopPropagation(); openDrawer(role); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="Edit Role"><Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" /></button>
      <button onClick={(e) => { e.stopPropagation(); deleteRole(role.id); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="Delete Role"><Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" /></button>
    </>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Role-Based Access Control</h1>
        <button onClick={() => openDrawer()} className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm text-sm flex items-center gap-1 shadow-sm transition-colors"><Plus className="w-4 h-4"/> Create Role</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable columns={columns} data={roles} actions={actions} onRowClick={(role) => openDrawer(role)} />
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title={selectedRole ? "Edit Role & Permissions" : "Create New Role"}>
        <form onSubmit={saveRole} className="space-y-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Role Name</label>
            <input name="name" list="role-suggestions" defaultValue={selectedRole?.name} placeholder="Type or select a role..." className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all" required />
            <datalist id="role-suggestions">
              {predefinedRoles.map(r => <option key={r} value={r} />)}
            </datalist>
            <p className="text-[10px] text-gray-500 mt-1">Start typing to see suggestions or enter a custom role name.</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-100 dark:border-gray-700">Assign Permissions</label>
            <div className="space-y-3">
              {allPermissions.map((perm) => (
                <label key={perm} className="flex items-center gap-3 cursor-pointer p-2 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <input 
                    type="checkbox" 
                    name={`perm_${perm}`} 
                    defaultChecked={selectedRole?.permissions?.includes(perm)}
                    className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" 
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{perm}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm">Save Role</button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}