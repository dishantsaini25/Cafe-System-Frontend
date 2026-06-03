import api from "@/lib/axios";
import Cookies from "js-cookie";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export const invoicesService = {
  getAll: (params = {})     => api.get("/invoices", { params }).then(r => r.data),
  getById: (id)             => api.get(`/invoices/${id}`).then(r => r.data.data),
  emailInvoice: (id, email) => api.post(`/invoices/${id}/email`, { email }).then(r => r.data),

  /**
   * Returns a URL with token appended so browser can open PDF directly.
   */
  pdfUrl: (id) => {
    const token = Cookies.get("accessToken") || "";
    return `${BASE}/invoices/${id}/pdf?token=${encodeURIComponent(token)}`;
  },
};
