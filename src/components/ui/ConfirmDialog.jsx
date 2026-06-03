"use client";

import { AlertTriangle } from "lucide-react";

/**
 * Center-screen confirmation dialog
 * Props: isOpen, title, message, confirmLabel, onConfirm, onCancel, danger
 */
export default function ConfirmDialog({
  isOpen,
  title       = "Are you sure?",
  message     = "This action cannot be undone.",
  confirmLabel= "Yes, Delete",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  danger      = true,
}) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-[2px]"
        onClick={onCancel}
      />

      {/* Dialog */}
      <div className="fixed inset-0 z-[101] flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-sm p-6 animate-in fade-in zoom-in-95 duration-200">
          {/* Icon */}
          <div className={`mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center ${danger ? "bg-red-100 dark:bg-red-900/30" : "bg-amber-100 dark:bg-amber-900/30"}`}>
            <AlertTriangle className={`w-6 h-6 ${danger ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400"}`} />
          </div>

          {/* Text */}
          <h3 className="text-center text-base font-bold text-gray-900 dark:text-white mb-1">
            {title}
          </h3>
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-6">
            {message}
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 text-sm font-semibold rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg text-white transition-colors ${
                danger
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
