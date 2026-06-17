"use client";

import { useState, useEffect, useCallback } from "react";
import Tabs from "@/components/ui/Tabs";
import Drawer from "@/components/ui/Drawer";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import { reviewsAdminService } from "@/services/reviews.service";
import { toast } from "react-toastify";
import {
  Star, Plus, Edit, Trash2, Loader2, CheckCircle2,
  MessageSquare, Phone, User, Filter,
} from "lucide-react";

const RATINGS = [1, 2, 3, 4, 5];
const CATEGORIES = ["Food", "Service", "Vibe", "Ambience", "Value", "General"];
const STAR_COLORS = { 1: "#ef4444", 2: "#f97316", 3: "#eab308", 4: "#84cc16", 5: "#22c55e" };

function StarDisplay({ rating, size = 14 }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(s => (
        <Star key={s} size={size}
          fill={s <= rating ? STAR_COLORS[rating] : "transparent"}
          stroke={s <= rating ? STAR_COLORS[rating] : "rgba(156,163,175,0.4)"}
          strokeWidth={1.5} />
      ))}
    </div>
  );
}

// ── Template Manager tab ──────────────────────────────────────────────────────
function TemplateManager() {
  const [templates, setTemplates] = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [ratingFilter, setRatingFilter] = useState("");
  const [loading, setLoading]     = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing]     = useState(null); // null = new
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState(null);
  const pageSize = 15;

  // form state
  const [form, setForm] = useState({ rating: 5, comment: "", category: "General" });

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reviewsAdminService.getTemplates({
        page, limit: pageSize, ...(ratingFilter && { rating: ratingFilter }),
      });
      setTemplates(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch { toast.error("Failed to load templates"); }
    finally { setLoading(false); }
  }, [page, ratingFilter]);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  const openNew = () => {
    setEditing(null);
    setForm({ rating: 5, comment: "", category: "General" });
    setDrawerOpen(true);
  };

  const openEdit = (tpl) => {
    setEditing(tpl);
    setForm({ rating: tpl.rating, comment: tpl.comment, category: tpl.category });
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.comment.trim()) { toast.warning("Comment is required"); return; }
    setSaving(true);
    try {
      if (editing) {
        await reviewsAdminService.updateTemplate(editing.id, form);
        toast.success("Template updated");
      } else {
        await reviewsAdminService.createTemplate(form);
        toast.success("Template created");
      }
      setDrawerOpen(false);
      await fetchTemplates();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this template?")) return;
    setDeleting(id);
    try {
      await reviewsAdminService.deleteTemplate(id);
      toast.success("Template deleted");
      await fetchTemplates();
    } catch { toast.error("Delete failed"); }
    finally { setDeleting(null); }
  };

  const columns = [
    { key: "rating",   label: "Stars",    render: (v) => <StarDisplay rating={v} /> },
    { key: "comment",  label: "Comment",  render: (v) => <span className="text-xs">{v}</span> },
    { key: "category", label: "Category", render: (v) => (
      <span className="text-[10px] bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded-sm font-semibold">{v}</span>
    )},
    { key: "isActive", label: "Active", render: (v) => (
      <span className={`text-[10px] font-bold ${v ? "text-green-600" : "text-gray-400"}`}>{v ? "Yes" : "No"}</span>
    )},
  ];

  const actions = (tpl) => (
    <div className="flex gap-1">
      <button onClick={e => { e.stopPropagation(); openEdit(tpl); }}
        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm">
        <Edit className="w-3.5 h-3.5 text-blue-600" />
      </button>
      <button onClick={e => { e.stopPropagation(); handleDelete(tpl.id); }}
        disabled={deleting === tpl.id}
        className="p-1 hover:bg-red-50 rounded-sm">
        {deleting === tpl.id
          ? <Loader2 className="w-3.5 h-3.5 text-red-400 animate-spin" />
          : <Trash2 className="w-3.5 h-3.5 text-red-500" />}
      </button>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <div className="flex gap-1">
            <button onClick={() => { setRatingFilter(""); setPage(1); }}
              className={`px-2 py-1 rounded-sm text-[10px] font-semibold ${!ratingFilter ? "bg-amber-600 text-white" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"}`}>
              All
            </button>
            {RATINGS.map(r => (
              <button key={r} onClick={() => { setRatingFilter(r); setPage(1); }}
                className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${String(ratingFilter) === String(r) ? "bg-amber-600 text-white" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"}`}>
                {r}★
              </button>
            ))}
          </div>
        </div>
        <button onClick={openNew}
          className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors">
          <Plus className="w-3.5 h-3.5" /> Add Template
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {loading
          ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
          : templates.length === 0
            ? <p className="text-center text-xs text-gray-400 py-10">No templates yet. Add some suggestions!</p>
            : <DataTable columns={columns} data={templates} actions={actions} onRowClick={openEdit} />}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={page} totalPages={Math.max(1, Math.ceil(total/pageSize))} onPageChange={setPage} />
        </div>
      </div>

      {/* Add/Edit Drawer */}
      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Template" : "Add Review Template"}>
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-2">Star Rating</label>
            <div className="flex gap-2">
              {RATINGS.map(r => (
                <button key={r} type="button"
                  onClick={() => setForm(f => ({ ...f, rating: r }))}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all"
                  style={{
                    background: form.rating === r ? STAR_COLORS[r] : "rgba(156,163,175,0.1)",
                    color: form.rating === r ? "white" : "#9ca3af",
                    border: form.rating === r ? "2px solid transparent" : "1px solid rgba(156,163,175,0.2)",
                  }}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Suggested Comment <span className="text-red-500">*</span>
            </label>
            <textarea value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
              rows={4} placeholder="e.g. The coffee was absolutely amazing! Loved the cozy ambience..."
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none resize-none" />
            <p className="text-gray-400 mt-1">{form.comment.length}/500 chars</p>
          </div>

          {editing && (
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isActive"
                checked={form.isActive !== false}
                onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                className="accent-amber-600" />
              <label htmlFor="isActive" className="text-gray-700 dark:text-gray-300">Active (shown to customers)</label>
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <button type="button" onClick={() => setDrawerOpen(false)}
              className="px-4 py-2 font-semibold border border-gray-300 dark:border-gray-600 rounded-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60">
              {saving ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</> : "Save Template"}
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}

// ── Feedback Inbox tab ────────────────────────────────────────────────────────
function FeedbackInbox() {
  const [feedback, setFeedback]   = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [resolved, setResolved]   = useState("false");
  const [loading, setLoading]     = useState(true);
  const [resolving, setResolving] = useState(null);
  const [selected, setSelected]   = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pageSize = 10;

  const fetchFeedback = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reviewsAdminService.getFeedback({
        page, limit: pageSize, resolved,
      });
      setFeedback(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch { toast.error("Failed to load feedback"); }
    finally { setLoading(false); }
  }, [page, resolved]);

  useEffect(() => { fetchFeedback(); }, [fetchFeedback]);

  const handleResolve = async (id) => {
    setResolving(id);
    try {
      await reviewsAdminService.resolveFeedback(id);
      toast.success("Marked as resolved");
      await fetchFeedback();
      setDrawerOpen(false);
    } catch { toast.error("Failed to resolve"); }
    finally { setResolving(null); }
  };

  const viewDetail = (fb) => { setSelected(fb); setDrawerOpen(true); };

  const columns = [
    { key: "rating",       label: "Rating",   render: (v) => <StarDisplay rating={v} size={12} /> },
    { key: "customerName", label: "Customer", render: (v) => <span className="font-semibold text-xs">{v}</span> },
    { key: "comment",      label: "Complaint", render: (v) => (
      <span className="text-xs text-gray-500 line-clamp-1 max-w-[200px]">{v}</span>
    )},
    { key: "createdAt",    label: "Date",     render: (v) => <span className="text-xs text-gray-400">{new Date(v).toLocaleDateString("en-IN")}</span> },
    { key: "isResolved",   label: "Status",   render: (v) => (
      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm ${
        v ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400" : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"}`}>
        {v ? "Resolved" : "Pending"}
      </span>
    )},
  ];

  const actions = (fb) => (
    <div className="flex gap-1">
      <button onClick={e => { e.stopPropagation(); viewDetail(fb); }}
        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-sm">
        <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
      </button>
      {!fb.isResolved && (
        <button onClick={e => { e.stopPropagation(); handleResolve(fb.id); }}
          disabled={resolving === fb.id}
          className="p-1 hover:bg-green-50 rounded-sm" title="Mark resolved">
          {resolving === fb.id
            ? <Loader2 className="w-3.5 h-3.5 animate-spin text-green-500" />
            : <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />}
        </button>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800/80 p-0.5 rounded-sm border border-gray-200/20">
          {[["false","Pending"],["true","Resolved"],["","All"]].map(([val,label]) => (
            <button key={val} onClick={() => { setResolved(val); setPage(1); }}
              className={`px-2.5 py-1 rounded-sm text-[10px] font-semibold transition-all ${
                resolved === val ? "bg-amber-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800"}`}>
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-gray-400">{total} record{total !== 1 ? "s" : ""}</span>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-sm border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
        {loading
          ? <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-600 animate-spin" /></div>
          : feedback.length === 0
            ? <p className="text-center text-xs text-gray-400 py-10">No feedback in this category</p>
            : <DataTable columns={columns} data={feedback} actions={actions} onRowClick={viewDetail} />}
        <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <Pagination currentPage={page} totalPages={Math.max(1, Math.ceil(total/pageSize))} onPageChange={setPage} />
        </div>
      </div>

      {/* Detail Drawer */}
      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Feedback Detail">
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-sm border border-gray-200 dark:border-gray-800">
              <StarDisplay rating={selected.rating} size={18} />
              <p className="font-bold text-gray-900 dark:text-white mt-3 text-sm">{selected.customerName}</p>
              {selected.customerPhone && (
                <div className="flex items-center gap-1 mt-0.5 text-gray-500">
                  <Phone className="w-3 h-3" />
                  <span>{selected.customerPhone}</span>
                </div>
              )}
              <p className="text-gray-400 text-[10px] mt-1">
                {new Date(selected.createdAt).toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Complaint</p>
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200/40 dark:border-red-900/30 rounded-sm p-3">
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">{selected.comment}</p>
              </div>
            </div>

            {selected.isResolved ? (
              <div className="flex items-center gap-2 bg-green-50 dark:bg-green-950/20 border border-green-200/40 rounded-sm p-3">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <div>
                  <p className="font-semibold text-green-700 dark:text-green-400">Resolved</p>
                  {selected.resolvedAt && (
                    <p className="text-green-600 text-[10px]">{new Date(selected.resolvedAt).toLocaleString("en-IN")}</p>
                  )}
                </div>
              </div>
            ) : (
              <button onClick={() => handleResolve(selected.id)} disabled={resolving === selected.id}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
                {resolving === selected.id
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Resolving...</>
                  : <><CheckCircle2 className="w-4 h-4" /> Mark as Resolved</>}
              </button>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ReviewsPage() {
  const tabs = [
    { id: "feedback",  label: "Feedback Inbox",    content: <FeedbackInbox /> },
    { id: "templates", label: "Review Templates",  content: <TemplateManager /> },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Review Manager</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Filter negative feedback internally. Boost positive reviews to Google.
          </p>
        </div>
        <a href="/feedback" target="_blank" rel="noreferrer"
          className="text-xs bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 px-2.5 py-1.5 rounded-sm font-semibold hover:bg-amber-100 transition-colors flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5" /> Preview Page
        </a>
      </div>
      <Tabs tabs={tabs} defaultTab="feedback" />
    </div>
  );
}
