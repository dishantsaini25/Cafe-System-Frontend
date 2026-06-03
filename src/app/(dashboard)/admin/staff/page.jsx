"use client";

import { useState, useEffect, useCallback } from "react";
import DataTable from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { staffService } from "@/services/staff.service";
import { rolesService } from "@/services/roles.service";
import { toast } from "react-toastify";
import { Plus, Edit, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";

export default function StaffPage() {
  const [staff, setStaff]           = useState([]);
  const [roles, setRoles]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected]     = useState(null);
  const [showPwd, setShowPwd]       = useState(false);
  const [confirm, setConfirm]       = useState({ open: false, id: null });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([staffService.getAll({ limit: 50 }), rolesService.getAll()]);
      setStaff(s.data || []);
      setRoles(r);
    } catch { toast.error("Failed to load staff"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openDrawer = (person = null) => { setSelected(person); setShowPwd(false); setDrawerOpen(true); };

  const saveStaff = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.target);
    const data = {
      name:     fd.get("name"),
      email:    fd.get("email"),
      roleId:   fd.get("roleId"),
      dutyTime: fd.get("dutyTime") || null,
    };
    const pwd = fd.get("password");
    if (pwd && pwd.trim()) data.password = pwd.trim();

    try {
      if (selected) {
        // For update, don't send email (can't change email after creation)
        const { email, ...updateData } = data;
        const updated = await staffService.update(selected.id, updateData);
        setStaff((prev) => prev.map((s) => (s.id === selected.id ? updated : s)));
        toast.success("Staff profile updated");
      } else {
        if (!data.password) { toast.error("Password is required"); setSaving(false); return; }
        const created = await staffService.create(data);
        setStaff((prev) => [created, ...prev]);
        toast.success("Staff member added");
      }
      setDrawerOpen(false);
    } catch (err) { toast.error(err.response?.data?.message || "Save failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setConfirm({ open: false, id: null });
    try {
      await staffService.delete(confirm.id);
      setStaff((prev) => prev.filter((s) => s.id !== confirm.id));
      toast.success("Staff member removed");
    } catch (err) { toast.error(err.response?.data?.message || "Delete failed"); }
  };

  const columns = [
    { key: "name",   label: "Name",   render: (v) => <span className="font-medium text-gray-900 dark:text-white">{v}</span> },
    { key: "role",   label: "Role",   render: (_, r) => <span className="text-amber-600 dark:text-amber-500 font-semibold text-[11px] uppercase bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-sm">{r.role?.name}</span> },
    { key: "email",  label: "Email",  render: (v) => <span className="text-xs text-gray-500">{v}</span> },
    { key: "dutyTime", label: "Duty Time", render: (v) => <span className="text-xs text-gray-500">{v || "—"}</span> },
    { key: "status", label: "Status", render: (v) => <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-semibold ${v === "ACTIVE" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500"}`}>{v}</span> },
  ];

  const actions = (person) => (
    <div className="flex gap-1">
      <button onClick={(e) => { e.stopPropagation(); openDrawer(person); }} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm"><Edit className="w-4 h-4 text-blue-600" /></button>
      <button onClick={(e) => { e.stopPropagation(); setConfirm({ open: true, id: person.id }); }} className="p-1 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-sm"><Trash2 className="w-4 h-4 text-red-600" /></button>
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Staff Management</h1>
        <button onClick={() => openDrawer()} className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm text-sm flex items-center gap-1 shadow-sm transition-colors"><Plus className="w-4 h-4" /> Add Staff</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {loading ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
        : <DataTable columns={columns} data={staff} actions={actions} onRowClick={openDrawer} />}
      </div>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title={selected ? "Edit Staff Profile" : "Add New Staff"}>
        <form onSubmit={saveStaff} className="space-y-4">
          {[
            { name: "name",     label: "Full Name",    type: "text",  placeholder: "John Doe",            required: true,  value: selected?.name },
            { name: "email",    label: "Email Address",type: "email", placeholder: "john@cafe.com",       required: true,  value: selected?.email },
            { name: "dutyTime", label: "Duty Time",    type: "text",  placeholder: "09:00 AM - 05:00 PM", required: false, value: selected?.dutyTime },
          ].map(({ name, label, type, placeholder, required, value }) => (
            <div key={name}>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
              <input name={name} type={type} defaultValue={value} placeholder={placeholder} required={required}
                className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
            <div className="relative">
              <input name="password" type={showPwd ? "text" : "password"} placeholder={selected ? "Leave blank to keep unchanged" : "Min 6 characters"}
                required={!selected} className="w-full p-2 pr-10 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
              <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Assign Role</label>
            <select name="roleId" defaultValue={selected?.roleId || selected?.role?.id || ""} required className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none">
              <option value="">Select role...</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button type="button" onClick={() => setDrawerOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-sm shadow-sm flex items-center gap-1">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}{saving ? "Saving..." : "Save Staff"}
            </button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog isOpen={confirm.open} title="Remove Staff Member?" message="This will deactivate the staff account. They won't be able to log in." confirmLabel="Yes, Remove" onConfirm={handleDelete} onCancel={() => setConfirm({ open: false, id: null })} />
    </div>
  );
}
