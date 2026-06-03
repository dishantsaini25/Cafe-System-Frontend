"use client";

import { useState, useEffect, useCallback } from "react";
import DataTable from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { rolesService } from "@/services/roles.service";
import { toast } from "react-toastify";
import { Shield, Plus, Edit, Trash2, Loader2 } from "lucide-react";

export default function RolesPage() {
  const [roles, setRoles]                   = useState([]);
  const [permissions, setPermissions]       = useState({});
  const [loading, setLoading]               = useState(true);
  const [saving, setSaving]                 = useState(false);
  const [drawerOpen, setDrawerOpen]         = useState(false);
  const [selectedRole, setSelectedRole]     = useState(null);
  const [confirm, setConfirm]               = useState({ open: false, id: null, name: "" });
  const [checkedPerms, setCheckedPerms]     = useState({});

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [r, p] = await Promise.all([rolesService.getAll(), rolesService.getPermissions()]);
      setRoles(r);
      setPermissions(p);
    } catch { toast.error("Failed to load roles"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openDrawer = (role = null) => {
    setSelectedRole(role);
    // Pre-check existing permissions
    const initial = {};
    if (role) {
      role.permissions?.forEach((p) => { initial[p.id] = true; });
    }
    setCheckedPerms(initial);
    setDrawerOpen(true);
  };

  const allPermissionsList = Object.entries(permissions).flatMap(([module, actions]) =>
    actions.map((a) => ({ id: a.id, module, action: a.action, label: `${module} — ${a.action}` }))
  );

  const saveRole = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const permissionIds = Object.entries(checkedPerms).filter(([,v]) => v).map(([id]) => id);
    if (permissionIds.length === 0) { toast.warning("Select at least one permission"); return; }
    setSaving(true);
    const data = { name: fd.get("name"), description: fd.get("description") || "", permissionIds };
    try {
      if (selectedRole) {
        const updated = await rolesService.update(selectedRole.id, data);
        setRoles((prev) => prev.map((r) => (r.id === selectedRole.id ? updated : r)));
        toast.success("Role updated");
      } else {
        const created = await rolesService.create(data);
        setRoles((prev) => [...prev, created]);
        toast.success("Role created");
      }
      setDrawerOpen(false);
    } catch (err) { toast.error(err.response?.data?.message || "Save failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setConfirm({ open: false, id: null, name: "" });
    try {
      await rolesService.delete(confirm.id);
      setRoles((prev) => prev.filter((r) => r.id !== confirm.id));
      toast.success(`Role "${confirm.name}" deleted`);
    } catch (err) { toast.error(err.response?.data?.message || "Delete failed"); }
  };

  const toggleModule = (module, checked) => {
    const modulePerms = permissions[module] || [];
    const update = { ...checkedPerms };
    modulePerms.forEach((p) => { update[p.id] = checked; });
    setCheckedPerms(update);
  };

  const columns = [
    { key: "name", label: "Role Name", render: (v, r) => (
      <span className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <Shield className="w-4 h-4 text-amber-500" /> {v}
        {r.isSystem && <span className="text-[9px] bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded-sm font-semibold uppercase">System</span>}
      </span>
    )},
    { key: "permissions", label: "Permissions", render: (perms) => (
      <div className="flex flex-wrap gap-1 max-w-xs">
        {perms?.length > 0 ? perms.slice(0,3).map((p,i) => (
          <span key={i} className="text-[9px] bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 px-1.5 py-0.5 rounded-sm">{p.module}:{p.action}</span>
        )) : <span className="text-[10px] text-gray-400">No permissions</span>}
        {perms?.length > 3 && <span className="text-[9px] text-gray-400">+{perms.length-3} more</span>}
      </div>
    )},
    { key: "userCount", label: "Users", render: (v) => <span className="text-xs text-gray-500">{v}</span> },
  ];

  const actions = (role) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); openDrawer(role); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Edit className="w-4 h-4 text-blue-600" /></button>
      {!role.isSystem && <button onClick={(e) => { e.stopPropagation(); setConfirm({ open: true, id: role.id, name: role.name }); }} className="p-1 hover:bg-red-50 rounded-sm"><Trash2 className="w-4 h-4 text-red-600" /></button>}
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Role-Based Access Control</h1>
        <button onClick={() => openDrawer()} className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm text-sm flex items-center gap-1 shadow-sm transition-colors"><Plus className="w-4 h-4" /> Create Role</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
        : <DataTable columns={columns} data={roles} actions={actions} onRowClick={openDrawer} />}
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title={selectedRole ? "Edit Role & Permissions" : "Create New Role"}>
        <form onSubmit={saveRole} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Role Name</label>
            <input name="name" defaultValue={selectedRole?.name} placeholder="e.g. Manager" required className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-100 dark:border-gray-700">Permissions</label>
            <div className="space-y-4">
              {Object.entries(permissions).map(([module, actions]) => {
                const allChecked = actions.every((a) => checkedPerms[a.id]);
                const someChecked = actions.some((a) => checkedPerms[a.id]);
                return (
                  <div key={module}>
                    <label className="flex items-center gap-2 mb-1.5 cursor-pointer">
                      <input type="checkbox" checked={allChecked} ref={(el) => { if (el) el.indeterminate = someChecked && !allChecked; }}
                        onChange={(e) => toggleModule(module, e.target.checked)}
                        className="w-3.5 h-3.5 text-amber-600 rounded border-gray-300 focus:ring-amber-500" />
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wide">{module}</span>
                    </label>
                    <div className="ml-5 flex flex-wrap gap-2">
                      {actions.map((perm) => (
                        <label key={perm.id} className="flex items-center gap-1.5 cursor-pointer">
                          <input type="checkbox" checked={!!checkedPerms[perm.id]} onChange={(e) => setCheckedPerms((p) => ({ ...p, [perm.id]: e.target.checked }))}
                            className="w-3 h-3 text-amber-600 rounded border-gray-300 focus:ring-amber-500" />
                          <span className="text-[11px] text-gray-600 dark:text-gray-400">{perm.action}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm flex items-center gap-1">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}{saving ? "Saving..." : "Save Role"}
            </button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog isOpen={confirm.open} title={`Delete "${confirm.name}"?`} message="This role will be permanently removed. Make sure no staff is assigned to it." confirmLabel="Yes, Delete Role" onConfirm={handleDelete} onCancel={() => setConfirm({ open: false, id: null, name: "" })} />
    </div>
  );
}
