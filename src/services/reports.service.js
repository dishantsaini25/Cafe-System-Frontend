import api from "@/lib/axios";

export const reportsService = {
  getDashboard: ()           => api.get("/reports/dashboard").then(r => r.data.data),
  getSales: (range)          => api.get("/reports/sales", { params: { range } }).then(r => r.data.data),
  getTopItems: (limit = 10)  => api.get("/reports/items", { params: { limit } }).then(r => r.data.data),
  getCategories: ()          => api.get("/reports/categories").then(r => r.data.data),
  getTax: (range)            => api.get("/reports/tax", { params: { range } }).then(r => r.data.data),
  getStaff: ()               => api.get("/reports/staff").then(r => r.data.data),
};
