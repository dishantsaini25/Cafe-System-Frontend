import api from "@/lib/axios";

export const billingService = {
  getAll: (params = {})  => api.get("/billing", { params }).then(r => r.data),
  getById: (id)          => api.get(`/billing/${id}`).then(r => r.data.data),
  create: (data)         => api.post("/billing", data).then(r => r.data.data),
};
