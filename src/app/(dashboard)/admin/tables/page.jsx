"use client";

import { useState, useEffect, useCallback } from "react";
import Drawer from "@/components/ui/Drawer";
import DataTable from "@/components/ui/DataTable";
import Tabs from "@/components/ui/Tabs";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { tablesService } from "@/services/tables.service";
import { toast } from "react-toastify";
import {
  QrCode, RefreshCw, Plus, Edit, Trash2,
  Printer, Loader2, LogOut, Users,
} from "lucide-react";

const STATUS_COLORS = {
  FREE:     "bg-green-50 text-green-700 border-green-200/50 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900/30",
  OCCUPIED: "bg-red-50 text-red-700 border-red-200/50 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/30",
  RESERVED: "bg-amber-50 text-amber-700 border-amber-200/50 dark:bg-amber-950/30 dark:text-amber-400",
};

export default function TablesPage() {
  const [tables,        setTables]        = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [saving,        setSaving]        = useState(false);
  const [drawerOpen,    setDrawerOpen]    = useState(false);
  const [drawerType,    setDrawerType]    = useState("table");
  const [selectedTable, setSelectedTable] = useState(null);
  const [isEditing,     setIsEditing]     = useState(false);
  const [confirm,       setConfirm]       = useState({ open: false, id: null, type: "" });
  const [regen,         setRegen]         = useState(null);
  const [clearingId,    setClearingId]    = useState(null);

  const fetchTables = useCallback(async () => {
    setLoading(true);
    try { setTables(await tablesService.getAll()); }
    catch { toast.error("Failed to load tables"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTables(); }, [fetchTables]);

  const openDrawer = (table = null, editing = false, type = "table") => {
    setSelectedTable(table); setIsEditing(editing || !table); setDrawerType(type); setDrawerOpen(true);
  };

  /* â”€â”€ Save table â”€â”€ */
  const saveTable = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd   = new FormData(e.target);
    const data = { number: Number(fd.get("number")), capacity: Number(fd.get("capacity")), area: fd.get("area") };
    try {
      if (selectedTable) {
        const updated = await tablesService.update(selectedTable.id, data);
        setTables(prev => prev.map(t => t.id === selectedTable.id ? updated : t));
        toast.success("Table updated");
      } else {
        await tablesService.create(data);
        toast.success("Table created with QR code");
        await fetchTables();
      }
      setDrawerOpen(false);
    } catch (err) { toast.error(err.response?.data?.message || "Save failed"); }
    finally { setSaving(false); }
  };

  /* â”€â”€ Link QR â”€â”€ */
  const linkQr = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.target);
    try {
      await tablesService.linkQr(fd.get("tableId"), fd.get("qrCodeId"));
      toast.success("QR code linked");
      await fetchTables();
      setDrawerOpen(false);
    } catch (err) { toast.error(err.response?.data?.message || "Link failed"); }
    finally { setSaving(false); }
  };

  /* â”€â”€ Delete table â”€â”€ */
  const handleDelete = async () => {
    const id = confirm.id;
    setConfirm({ open: false, id: null, type: "" });
    try {
      await tablesService.delete(id);
      setTables(prev => prev.filter(t => t.id !== id));
      toast.success("Table deleted");
      setDrawerOpen(false);
    } catch (err) { toast.error(err.response?.data?.message || "Delete failed"); }
  };

  /* â”€â”€ Regenerate QR â”€â”€ */
  const handleRegenQr = async (id) => {
    setRegen(id);
    try {
      const result = await tablesService.regenerateQr(id);
      setTables(prev => prev.map(t => t.id === id ? { ...t, ...result } : t));
      toast.success("QR code regenerated");
    } catch { toast.error("Regenerate failed"); }
    finally { setRegen(null); }
  };

  /* â”€â”€ Clear Table (checkout) â€” admin resets session â”€â”€ */
  const handleClearTable = async (id) => {
    setClearingId(id);
    try {
      await tablesService.checkOut(id);
      setTables(prev => prev.map(t =>
        t.id === id ? { ...t, status: "FREE", sessionId: null } : t
      ));
      // Update drawer if open on this table
      if (selectedTable?.id === id) {
        setSelectedTable(prev => ({ ...prev, status: "FREE", sessionId: null }));
      }
      toast.success("Table cleared â€” guest checked out");
    } catch (err) {
      toast.error(err.response?.data?.message || "Clear table failed");
    } finally {
      setClearingId(null);
    }
  };

  /* â”€â”€ Table columns â”€â”€ */
  const columns = [
    { key: "number",   label: "Table",    render: (v) => <span className="font-semibold text-xs">Table {v}</span> },
    { key: "capacity", label: "Capacity", render: (v) => `${v} persons` },
    { key: "area",     label: "Area",     render: (v) => <span className="capitalize text-xs">{v?.toLowerCase()}</span> },
    {
      key: "status", label: "Status",
      render: (v, row) => (
        <div className="flex items-center gap-1.5">
          <span className={`px-2 py-0.5 rounded-sm text-[9px] uppercase font-bold border ${STATUS_COLORS[v]}`}>{v}</span>
          {v === "OCCUPIED" && row.sessionId && (
            <span className="text-[9px] text-gray-400 italic">session active</span>
          )}
        </div>
      ),
    },
  ];

  const actions = (table) => (
    <div className="flex gap-1">
      <button onClick={e => { e.stopPropagation(); openDrawer(table, true); }}
        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm" title="Edit">
        <Edit className="w-3.5 h-3.5 text-blue-600" />
      </button>
      {/* Clear Table â€” only shown when OCCUPIED */}
      {table.status === "OCCUPIED" && (
        <button
          onClick={e => { e.stopPropagation(); handleClearTable(table.id); }}
          disabled={clearingId === table.id}
          className="p-1 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-sm"
          title="Clear Table">
          {clearingId === table.id
            ? <Loader2 className="w-3.5 h-3.5 text-amber-600 animate-spin" />
            : <LogOut className="w-3.5 h-3.5 text-amber-600" />
          }
        </button>
      )}
      <button onClick={e => { e.stopPropagation(); setConfirm({ open: true, id: table.id, type: "delete" }); }}
        className="p-1 hover:bg-red-50 rounded-sm" title="Delete">
        <Trash2 className="w-3.5 h-3.5 text-red-500" />
      </button>
    </div>
  );

  /* â”€â”€ QR grid â”€â”€ */
  const qrGridContent = (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {tables.map(table => (
        <div key={table.id}
          className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 p-3 flex flex-col items-center shadow-sm hover:border-amber-500/50 transition-all">
          <div className="flex items-center gap-2 mb-1.5">
            <h3 className="font-bold text-xs text-gray-900 dark:text-white">Table {table.number}</h3>
            <span className={`px-1.5 py-0.5 rounded-sm text-[8px] uppercase font-bold border ${STATUS_COLORS[table.status]}`}>
              {table.status}
            </span>
          </div>
          <div className="bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-sm mb-2 border border-gray-100 dark:border-gray-800">
            {table.qrCode
              ? <img src={table.qrCode} alt={`QR Table ${table.number}`} className="w-16 h-16" />
              : <QrCode className="w-16 h-16 text-gray-400" />
            }
          </div>

          {/* Clear Table button â€” only when occupied */}
          {table.status === "OCCUPIED" && (
            <button
              onClick={() => handleClearTable(table.id)}
              disabled={clearingId === table.id}
              className="w-full mb-1.5 text-[10px] bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:hover:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/30 px-1.5 py-1 rounded-sm flex items-center justify-center gap-1 font-semibold transition-colors">
              {clearingId === table.id
                ? <><Loader2 className="w-3 h-3 animate-spin" /> Clearingâ€¦</>
                : <><LogOut className="w-3 h-3" /> Clear Table</>
              }
            </button>
          )}

          <div className="flex gap-1.5 w-full">
            <button onClick={() => handleRegenQr(table.id)} disabled={regen === table.id}
              className="flex-1 text-[10px] bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-1.5 py-1 rounded-sm flex items-center justify-center gap-1 font-semibold">
              {regen === table.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />} Regen
            </button>
            <a href={tablesService.downloadQrPdf(table.id)} target="_blank" rel="noreferrer"
              className="flex-1 text-[10px] bg-amber-600 hover:bg-amber-700 text-white px-1.5 py-1 rounded-sm flex items-center justify-center gap-1 font-semibold">
              <Printer className="w-3 h-3" /> PDF
            </a>
          </div>
        </div>
      ))}
    </div>
  );

  const tableListContent = (
    <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
      {loading
        ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
        : <DataTable columns={columns} data={tables} actions={actions} onRowClick={t => openDrawer(t, false)} />
      }
    </div>
  );

  /* â”€â”€ Render â”€â”€ */
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Tables & QR Codes</h1>
        <div className="flex gap-2">
          <button onClick={() => openDrawer(null, true, "add_qr")}
            className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
            <QrCode className="w-3.5 h-3.5" /> Link QR
          </button>
          <button onClick={() => openDrawer(null, true, "table")}
            className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors">
            <Plus className="w-3.5 h-3.5" /> New Table
          </button>
        </div>
      </div>

      <Tabs
        tabs={[
          { id:"tables", label:"Table List",  content: tableListContent },
          { id:"qrs",    label:"QR Codes",    content: qrGridContent   },
        ]}
        defaultTab="tables"
      />

      {/* â”€â”€ Drawer â”€â”€ */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          drawerType === "add_qr"  ? "Link QR Code"   :
          !selectedTable           ? "Add New Table"  :
          isEditing                ? "Edit Table"     :
          `Table ${selectedTable?.number} Details`
        }
      >
        {/* Link QR form */}
        {drawerType === "add_qr" && (
          <form onSubmit={linkQr} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Select Table</label>
              <select name="tableId" required
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none">
                {tables.map(t => <option key={t.id} value={t.id}>Table {t.number} ({t.area})</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">QR Code ID</label>
              <input name="qrCodeId" placeholder="e.g. QR-TBL-001" required
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
            </div>
            <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)}
                className="px-3 py-1.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50">
                Cancel
              </button>
              <button type="submit" disabled={saving}
                className="px-3 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm">
                {saving ? "Linkingâ€¦" : "Link QR"}
              </button>
            </div>
          </form>
        )}

        {/* Add / Edit table form */}
        {drawerType === "table" && isEditing && (
          <form onSubmit={saveTable} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Table Number</label>
                <input name="number" type="number" defaultValue={selectedTable?.number} required
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
              </div>
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Capacity</label>
                <input name="capacity" type="number" defaultValue={selectedTable?.capacity} required
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Area</label>
              <select name="area" defaultValue={selectedTable?.area || "INDOOR"}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none">
                {["INDOOR","OUTDOOR","WINDOW","TERRACE","PRIVATE"].map(a =>
                  <option key={a} value={a}>{a}</option>
                )}
              </select>
            </div>
            <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)}
                className="px-3 py-1.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50">
                Cancel
              </button>
              <button type="submit" disabled={saving}
                className="px-3 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-sm flex items-center gap-1">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {saving ? "Savingâ€¦" : "Save Table"}
              </button>
            </div>
          </form>
        )}

        {/* Table detail view */}
        {drawerType === "table" && !isEditing && selectedTable && (
          <div className="space-y-4 text-xs">
            {/* Header info */}
            <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900/60 p-3 rounded-sm border border-gray-200 dark:border-gray-800">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">Table {selectedTable.number}</h3>
                <p className="text-gray-500 mt-0.5">{selectedTable.area} Â· {selectedTable.capacity} Persons</p>
              </div>
              <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-bold border ${STATUS_COLORS[selectedTable.status]}`}>
                {selectedTable.status}
              </span>
            </div>

            {/* Session info */}
            {selectedTable.status === "OCCUPIED" && (
              <div className="rounded-sm p-3 border border-amber-200/50 dark:border-amber-900/30 bg-amber-50/50 dark:bg-amber-950/20">
                <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-1">
                  Active Guest Session
                </p>
                <p className="text-gray-500 text-[10px]">
                  Session ID: <span className="font-mono">{selectedTable.sessionId?.slice(0, 16)}â€¦</span>
                </p>
                {selectedTable.sessionAt && (
                  <p className="text-gray-500 text-[10px] mt-0.5">
                    Checked in: {new Date(selectedTable.sessionAt).toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" })}
                  </p>
                )}
              </div>
            )}

            {/* QR code */}
            <div className="text-center">
              {selectedTable.qrCode &&
                <img src={selectedTable.qrCode} alt="QR" className="w-36 h-36 mx-auto border rounded-sm" />
              }
            </div>

            {/* Actions */}
            <div className="space-y-2">
              {/* Clear Table â€” only when occupied */}
              {selectedTable.status === "OCCUPIED" && (
                <button
                  onClick={() => handleClearTable(selectedTable.id)}
                  disabled={clearingId === selectedTable.id}
                  className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-sm font-semibold flex items-center justify-center gap-1.5 text-xs transition-colors disabled:opacity-60">
                  {clearingId === selectedTable.id
                    ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Clearing tableâ€¦</>
                    : <><LogOut className="w-3.5 h-3.5" /> Clear Table (Check-Out Guest)</>
                  }
                </button>
              )}
              <div className="flex gap-2">
                <button onClick={() => openDrawer(selectedTable, true)}
                  className="flex-1 border border-gray-300 dark:border-gray-600 py-1.5 rounded-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center gap-1">
                  <Edit className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => setConfirm({ open: true, id: selectedTable.id, type: "delete" })}
                  className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-sm font-semibold flex items-center gap-1">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Confirm delete */}
      <ConfirmDialog
        isOpen={confirm.open && confirm.type === "delete"}
        title="Delete Table?"
        message="This table and its QR code will be removed permanently."
        onConfirm={handleDelete}
        onCancel={() => setConfirm({ open: false, id: null, type: "" })}
      />
    </div>
  );
}

