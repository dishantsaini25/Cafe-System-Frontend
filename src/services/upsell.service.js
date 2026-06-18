import api from "@/lib/axios";
import axios from "axios";

const BASE = process.env.NEXT_PUBLIC_API_URL || "https://cafe-system-backend-9hw2.onrender.com/api/v1";
const pub  = axios.create({ baseURL: BASE, timeout: 8000 });

export const upsellPublicService = {
  /** GET /upsell/suggest/:menuItemId — returns { suggestedItem, message } or null */
  getSuggestion: (menuItemId) =>
    pub.get(`/upsell/suggest/${menuItemId}`).then(r => r.data.data).catch(() => null),
};

export const upsellAdminService = {
  getAll:   (params = {})       => api.get("/upsell", { params }).then(r => r.data),
  create:   (data)              => api.post("/upsell", data).then(r => r.data.data),
  toggle:   (id)                => api.patch(`/upsell/${id}/toggle`).then(r => r.data.data),
  delete:   (id)                => api.delete(`/upsell/${id}`).then(r => r.data.data),
};
