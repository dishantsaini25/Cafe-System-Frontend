import api from "@/lib/axios";
import axios from "axios";

const BASE = process.env.NEXT_PUBLIC_API_URL || "https://cafe-system-backend-9hw2.onrender.com/api/v1";

// Public (unauthenticated) client — uses same base as authenticated api
const pub = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 35000,
});

export const reviewsPublicService = {
  /** GET /reviews/templates?rating=X */
  getTemplates: (rating) => pub.get(`/reviews/templates`, { params: { rating } }).then(r => r.data.data),

  /** POST /reviews/private */
  submitPrivateFeedback: (data) => pub.post(`/reviews/private`, data).then(r => r.data.data),
};

export const reviewsAdminService = {
  /** GET /reviews/admin/feedback */
  getFeedback: (params = {}) => api.get("/reviews/admin/feedback", { params }).then(r => r.data),

  /** PATCH /reviews/admin/feedback/:id/resolve */
  resolveFeedback: (id) => api.patch(`/reviews/admin/feedback/${id}/resolve`).then(r => r.data.data),

  /** GET /reviews/admin/templates */
  getTemplates: (params = {}) => api.get("/reviews/admin/templates", { params }).then(r => r.data),

  /** POST /reviews/admin/templates */
  createTemplate: (data) => api.post("/reviews/admin/templates", data).then(r => r.data.data),

  /** PUT /reviews/admin/templates/:id */
  updateTemplate: (id, data) => api.put(`/reviews/admin/templates/${id}`, data).then(r => r.data.data),

  /** DELETE /reviews/admin/templates/:id */
  deleteTemplate: (id) => api.delete(`/reviews/admin/templates/${id}`).then(r => r.data.data),
};
