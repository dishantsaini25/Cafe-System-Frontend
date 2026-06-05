import api from "@/lib/axios";

export const notificationsService = {
  getAll:       (params = {}) => api.get("/notifications",            { params }).then(r => r.data),
  getRecent:    ()            => api.get("/notifications/recent").then(r => r.data.data),
  getAlerts:    (params = {}) => api.get("/notifications/alerts",     { params }).then(r => r.data),
  getLoginLogs: (params = {}) => api.get("/notifications/login-logs", { params }).then(r => r.data),
  getSettings:  ()            => api.get("/notifications/settings").then(r => r.data.data),
  updateSettings:(data)       => api.put("/notifications/settings", data).then(r => r.data.data),
  markRead:     (id)          => api.patch(`/notifications/${id}/read`).then(r => r.data),
  markAllRead:  ()            => api.patch("/notifications/read-all").then(r => r.data),
  sendTest:     ()            => api.post("/notifications/test").then(r => r.data),
};
