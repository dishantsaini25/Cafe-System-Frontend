import api from "@/lib/axios";
import Cookies from "js-cookie";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export const tablesService = {
  getAll: ()                        => api.get("/tables").then(r => r.data.data),
  getById: (id)                     => api.get(`/tables/${id}`).then(r => r.data.data),
  create: (data)                    => api.post("/tables", data).then(r => r.data.data),
  update: (id, data)                => api.put(`/tables/${id}`, data).then(r => r.data.data),
  delete: (id)                      => api.delete(`/tables/${id}`).then(r => r.data),
  updateStatus: (id, status)        => api.patch(`/tables/${id}/status`, { status }).then(r => r.data.data),
  regenerateQr: (id)                => api.post(`/tables/${id}/qr`).then(r => r.data.data),
  linkQr: (tableId, qrCodeId)       => api.post("/tables/link-qr", { tableId, qrCodeId }).then(r => r.data.data),
  /** Admin: clear table session + mark FREE */
  checkOut: (id)                    => api.post(`/tables/${id}/checkout`).then(r => r.data.data),

  /**
   * Returns a URL with the access token as a query param so the browser
   * can open it directly (no Authorization header needed for <a href> / window.open).
   */
  downloadQrPdf: (id) => {
    const token = Cookies.get("accessToken") || "";
    return `${BASE}/tables/${id}/qr/download?token=${encodeURIComponent(token)}`;
  },
};
