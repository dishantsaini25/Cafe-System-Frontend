import api from "@/lib/axios";

export const settingsService = {
  getCafe: ()             => api.get("/settings/cafe").then(r => r.data.data),
  updateCafe: (data)      => api.put("/settings/cafe", data).then(r => r.data.data),
  getBilling: ()          => api.get("/settings/billing").then(r => r.data.data),
  updateBilling: (data)   => api.put("/settings/billing", data).then(r => r.data.data),
  getPrinter: ()          => api.get("/settings/printer").then(r => r.data.data),
  updatePrinter: (data)   => api.put("/settings/printer", data).then(r => r.data.data),
};
