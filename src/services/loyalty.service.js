import api from "@/lib/axios";
import axios from "axios";

const BASE = process.env.NEXT_PUBLIC_API_URL || "https://cafe-system-backend-9hw2.onrender.com/api/v1";
const pub  = axios.create({ baseURL: BASE, timeout: 10000 });

export const loyaltyPublicService = {
  /** GET /loyalty/card/:phone — returns card or null */
  getCard: (phone) =>
    pub.get(`/loyalty/card/${encodeURIComponent(phone)}`).then(r => r.data.data),
};

export const loyaltyAdminService = {
  getAll:        (params = {})       => api.get("/loyalty", { params }).then(r => r.data),
  upsertCard:    (data)              => api.post("/loyalty", data).then(r => r.data.data),
  adjustStamps:  (id, delta, reason) => api.patch(`/loyalty/${id}/stamps`, { delta, reason }).then(r => r.data.data),
};
