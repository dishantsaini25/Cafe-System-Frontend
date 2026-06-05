"use client";

import { useState, useEffect, useCallback } from "react";
import DataTable    from "@/components/ui/DataTable";
import Drawer       from "@/components/ui/Drawer";
import Pagination   from "@/components/ui/Pagination";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { printService } from "@/services/print.service";
import { toast } from "react-toastify";
import {
  Printer, Settings2, Trash2, RefreshCw, Play, RotateCcw,
  Loader2, CheckCircle, XCircle, Clock, AlertTriangle, PlusCircle,
} from "lucide-react";

// ── Status badge config ───────────────────────────────────────────────────────
const STATUS_CFG = {
  PENDING:  { label: "Pending",   cls: "bg-blue-50 text-blue-700 border-blue-200/50 dark:bg-blue-900/20 dark:text-blue-400",   icon: Clock },
  PRINTING: { label: "Printing",  cls: "bg-amber-50 text-amber-700 border-amber-200/50 dark:bg-amber-900/20 dark:text-amber-400", icon: Printer },
  DONE:     { label: "Done",      cls: "bg-green-50 text-green-700 border-green-200/50 dark:bg-green-900/20 dark:text-green-400", icon: CheckCircle },
  FAILED:   { label: "Failed",    cls: "bg-red-50 text-red-700 border-red-200/50 dark:bg-red-900/20 dark:text-red-400",     icon: AlertTriangle },
  CANCELLED:{ label: "Cancelled", cls: "bg-gray-100 text-gray-500 border-gray-200/50 dark:bg-gray-800 dark:text-gray-400",  icon: XCircle },
};

const TYPE_CFG = {
  KOT:     "bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400",
  BILL:    "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
  INVOICE: "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
  QR:      "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400",
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs  < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function PrintPage() {
  const [jobs, setJobs]               = useState([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [statusFilter, setStatusFilter] = useState("active");
  const [stats, setStats]             = useState(null);
  const [loading, setLoading]         = useState(true);
  const [acting, setActing]           = useState(null);   // job id being acted on
  const [drawerOpen, setDrawerOpen]   = useState(false);
  const [addDrawerOpen, setAddDrawer] = useState(false);
  const [printerSettings, setPrinter] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [confirm, setConfirm]         = useState({ open: false, id: null, action: "" });
  const [clearConfirm, setClearConfirm] = useState(false);
  const pageSize = 10;

  // ── Fetch ─────────────────────────────────────────────────────────────────────
  const fetchQueue = useCallback(async (p = 1, filter = statusFilter) => {
    setLoading(true);
    try {
      const res = await printService.getQueue({ page: p, limit: pageSize, status: filter });
      setJobs(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch { toast.error("Failed to load print queue"); }
    finally { setLoading(false); }
  }, [statusFilter]);

  const fetchStats = useCallback(async () => {
    try { setStats(await printService.getStats()); } catch {}
  }, []);

  const fetchSettings = useCallback(async () => {
    try { setPrinter(await printService.getSettings()); } catch {}
  }, []);

  useEffect(() => {
    fetchQueue(1, statusFilter);
    fetchStats();
    fetchSettings();
  }, [statusFilter]);

  // ── Actions ───────────────────────────────────────────────────────────────────
  const handleExecute = async (id) => {
    setActing(id);
    try {
      const updated = await printService.executeJob(id);
      setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
      toast.success("Job sent to printer ✓");
      await fetchStats();
      // Remove DONE jobs from active view
      if (statusFilter === "active") {
        setJobs((prev) => prev.filter((j) => j.id !== id || updated.status !== "DONE"));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Print failed");
    } finally { setActing(null); }
  };

  const handleRetry = async (id) => {
    setActing(id);
    try {
      const updated = await printService.retryJob(id);
      setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
      toast.success("Job retried successfully");
      await fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Retry failed");
    } finally { setActing(null); }
  };

  const handleCancel = async () => {
    const { id } = confirm;
    setConfirm({ open: false, id: null, action: "" });
    setActing(id);
    try {
      const updated = await printService.cancelJob(id);
      setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
      if (statusFilter === "active") setJobs((prev) => prev.filter((j) => j.id !== id));
      toast.success("Job cancelled");
      await fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancel failed");
    } finally { setActing(null); }
  };

  const handleClearCompleted = async () => {
    setClearConfirm(false);
    try {
      const res = await printService.clearDone();
      toast.success(`Cleared ${res.cleared} completed jobs`);
      await fetchQueue(1, statusFilter);
      await fetchStats();
    } catch { toast.error("Clear failed"); }
  };

  const handleAddJob = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {
      type:          fd.get("type"),
      referenceId:   fd.get("referenceId"),
      referenceType: fd.get("type"),
      copies:        parseInt(fd.get("copies")) || 1,
    };
    try {
      const job = await printService.addJob(data);
      toast.success(`Print job ${job.type} added to queue`);
      await fetchQueue(1, statusFilter);
      await fetchStats();
      setAddDrawer(false);
      e.target.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add job");
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {
      printerIp:     fd.get("printerIp"),
      printerName:   fd.get("printerName"),
      defaultCopies: parseInt(fd.get("defaultCopies")) || 1,
      autoPrintKOT:  fd.get("autoPrintKOT") === "on",
      autoPrintBill: fd.get("autoPrintBill") === "on",
      paperWidth:    fd.get("paperWidth"),
    };
    setSavingSettings(true);
    try {
      const updated = await printService.saveSettings(data);
      setPrinter(updated);
      toast.success("Printer settings saved");
      setDrawerOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally { setSavingSettings(false); }
  };

  // ── Table columns ─────────────────────────────────────────────────────────────
  const columns = [
    {
      key: "id", label: "Job ID",
      render: (v) => (
        <span className="font-mono text-[10px] text-gray-500 dark:text-gray-400">
          {v.slice(0, 8).toUpperCase()}
        </span>
      ),
    },
    {
      key: "type", label: "Type",
      render: (v) => (
        <span className={`uppercase text-[9px] font-bold px-2 py-0.5 rounded-sm border border-transparent ${TYPE_CFG[v] || ""}`}>
          {v}
        </span>
      ),
    },
    {
      key: "referenceId", label: "Reference",
      render: (v) => <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{v}</span>,
    },
    {
      key: "copies", label: "Copies",
      render: (v) => <span className="text-xs text-gray-500">{v}x</span>,
    },
    {
      key: "createdAt", label: "Added",
      render: (v) => (
        <span className="text-xs text-gray-400" title={new Date(v).toLocaleString()}>
          {timeAgo(v)}
        </span>
      ),
    },
    {
      key: "status", label: "Status",
      render: (v) => {
        const cfg  = STATUS_CFG[v] || STATUS_CFG.PENDING;
        const Icon = cfg.icon;
        return (
          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-sm text-[9px] uppercase font-bold border w-fit ${cfg.cls}`}>
            <Icon className="w-2.5 h-2.5" /> {cfg.label}
          </span>
        );
      },
    },
  ];

  const actions = (job) => {
    const isActing = acting === job.id;
    const spin     = <Loader2 className="w-3.5 h-3.5 animate-spin" />;
    return (
      <div className="flex gap-1">
        {/* Print / Execute */}
        {["PENDING", "FAILED"].includes(job.status) && (
          <button
            onClick={(e) => { e.stopPropagation(); handleExecute(job.id); }}
            disabled={!!acting}
            className="p-1.5 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-sm transition-colors"
            title="Print Now"
          >
            {isActing ? spin : <Printer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />}
          </button>
        )}

        {/* Retry (FAILED only) */}
        {job.status === "FAILED" && (
          <button
            onClick={(e) => { e.stopPropagation(); handleRetry(job.id); }}
            disabled={!!acting}
            className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-sm transition-colors"
            title="Retry"
          >
            {isActing ? spin : <RotateCcw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
          </button>
        )}

        {/* Cancel */}
        {["PENDING", "FAILED"].includes(job.status) && (
          <button
            onClick={(e) => { e.stopPropagation(); setConfirm({ open: true, id: job.id, action: "cancel" }); }}
            disabled={!!acting}
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-sm transition-colors"
            title="Cancel Job"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
          </button>
        )}
      </div>
    );
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Print Queue</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAddDrawer(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Add Job
          </button>
          <button
            onClick={() => { fetchQueue(page, statusFilter); fetchStats(); }}
            className="p-1.5 border border-gray-200 dark:border-gray-700 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-500 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" /> Printer Settings
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {[
            { label: "Pending",   value: stats.pending,  color: "text-blue-600",   bg: "bg-blue-50 dark:bg-blue-900/20" },
            { label: "Failed",    value: stats.failed,   color: "text-red-600",    bg: "bg-red-50 dark:bg-red-900/20" },
            { label: "Completed", value: stats.done,     color: "text-green-600",  bg: "bg-green-50 dark:bg-green-900/20" },
            { label: "Total Jobs",value: stats.total,    color: "text-gray-600",   bg: "bg-gray-50 dark:bg-gray-800" },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-lg p-3 border border-transparent`}>
              <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{s.label}</p>
              <p className={`text-2xl font-bold mt-0.5 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter Tabs + Clear Button */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-0.5 rounded-sm border border-gray-200 dark:border-gray-700">
          {[
            { key: "active",    label: "Active" },
            { key: "all",       label: "All" },
            { key: "DONE",      label: "Completed" },
            { key: "CANCELLED", label: "Cancelled" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => { setStatusFilter(key); setPage(1); }}
              className={`px-2.5 py-1 text-[10px] font-semibold rounded-sm transition-all ${
                statusFilter === key
                  ? "bg-amber-600 text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {(stats?.done > 0 || stats?.cancelled > 0) && (
          <button
            onClick={() => setClearConfirm(true)}
            className="text-xs text-red-500 hover:text-red-700 hover:underline flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" /> Clear Completed
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Printer className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-sm font-medium">Queue is empty</p>
            <p className="text-xs mt-1 text-gray-400">
              {statusFilter === "active" ? "No pending or failed jobs" : "No jobs found"}
            </p>
          </div>
        ) : (
          <DataTable columns={columns} data={jobs} actions={actions} />
        )}

        {total > pageSize && (
          <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
            <Pagination
              currentPage={page}
              totalPages={Math.ceil(total / pageSize)}
              onPageChange={(p) => { setPage(p); fetchQueue(p, statusFilter); }}
            />
          </div>
        )}
      </div>

      {/* ── Add Job Drawer ──────────────────────────────────────────────────────── */}
      <Drawer isOpen={addDrawerOpen} onClose={() => setAddDrawer(false)} title="Add Print Job">
        <form onSubmit={handleAddJob} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Job Type</label>
            <select name="type" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" required>
              <option value="KOT">KOT (Kitchen Order Ticket)</option>
              <option value="BILL">Bill</option>
              <option value="INVOICE">Invoice</option>
              <option value="QR">QR Code</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Reference ID</label>
            <input name="referenceId" placeholder="e.g. ORD-20240601-1234 or BILL-..." required
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
            <p className="text-[10px] text-gray-400 mt-1">Order number, bill number, or invoice number</p>
          </div>
          <div>
            <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Copies</label>
            <input name="copies" type="number" min="1" max="5" defaultValue="1"
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <button type="button" onClick={() => setAddDrawer(false)}
              className="px-3 py-1.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit"
              className="px-3 py-1.5 font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-sm shadow-sm flex items-center gap-1">
              <PlusCircle className="w-3.5 h-3.5" /> Add to Queue
            </button>
          </div>
        </form>
      </Drawer>

      {/* ── Printer Settings Drawer ─────────────────────────────────────────────── */}
      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Printer Configuration">
        {printerSettings ? (
          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Thermal Printer IP Address</label>
              <input name="printerIp" defaultValue={printerSettings.printerIp || "192.168.1.100"}
                placeholder="192.168.1.100"
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none font-mono" />
              <p className="text-[10px] text-gray-400 mt-1">IP address or hostname of your thermal printer</p>
            </div>
            <div>
              <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Printer Name / Display Name</label>
              <input name="printerName" defaultValue={printerSettings.printerName || ""}
                placeholder="e.g. Kitchen Printer"
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Default Copies</label>
                <input name="defaultCopies" type="number" min="1" max="10"
                  defaultValue={printerSettings.defaultCopies || 1}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none" />
              </div>
              <div>
                <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">Paper Width</label>
                <select name="paperWidth" defaultValue={printerSettings.paperWidth || "80mm"}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none">
                  <option value="80mm">80mm (Standard)</option>
                  <option value="58mm">58mm (Compact)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-2">Auto-Print Settings</label>
              <label className="flex items-center gap-2.5 cursor-pointer p-2 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                <input type="checkbox" name="autoPrintKOT"
                  defaultChecked={printerSettings.autoPrintKOT !== false}
                  className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" />
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Auto-print KOT on new order</p>
                  <p className="text-[10px] text-gray-400">Automatically print Kitchen Order Ticket when an order is placed</p>
                </div>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer p-2 rounded-sm hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                <input type="checkbox" name="autoPrintBill"
                  defaultChecked={printerSettings.autoPrintBill === true}
                  className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500" />
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Auto-print Bill on payment</p>
                  <p className="text-[10px] text-gray-400">Automatically print receipt when a bill is generated</p>
                </div>
              </label>
            </div>

            <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)}
                className="px-3.5 py-1.5 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
                Cancel
              </button>
              <button type="submit" disabled={savingSettings}
                className="px-3.5 py-1.5 font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-sm shadow-sm flex items-center gap-1.5 transition-colors">
                {savingSettings && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {savingSettings ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex justify-center py-10">
            <Loader2 className="w-5 h-5 text-amber-600 animate-spin" />
          </div>
        )}
      </Drawer>

      {/* Cancel single job confirm */}
      <ConfirmDialog
        isOpen={confirm.open}
        title="Cancel Print Job?"
        message="This print job will be removed from the queue and cannot be restarted."
        confirmLabel="Yes, Cancel Job"
        onConfirm={handleCancel}
        onCancel={() => setConfirm({ open: false, id: null, action: "" })}
      />

      {/* Clear all completed confirm */}
      <ConfirmDialog
        isOpen={clearConfirm}
        title="Clear Completed Jobs?"
        message="All DONE and CANCELLED print jobs will be permanently removed from the queue."
        confirmLabel="Yes, Clear All"
        onConfirm={handleClearCompleted}
        onCancel={() => setClearConfirm(false)}
      />
    </div>
  );
}
