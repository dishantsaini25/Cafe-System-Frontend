import api from "@/lib/axios";

export const printService = {
  getQueue:    (params = {})  => api.get("/print/queue",  { params }).then(r => r.data),
  getStats:    ()             => api.get("/print/stats").then(r => r.data.data),
  addJob:      (data)         => api.post("/print/job", data).then(r => r.data.data),
  executeJob:  (id)           => api.patch(`/print/job/${id}/execute`).then(r => r.data.data),
  retryJob:    (id)           => api.patch(`/print/job/${id}/retry`).then(r => r.data.data),
  cancelJob:   (id)           => api.delete(`/print/job/${id}`).then(r => r.data.data),
  clearDone:   ()             => api.delete("/print/clear-completed").then(r => r.data.data),
  getSettings: ()             => api.get("/print/settings").then(r => r.data.data),
  saveSettings:(data)         => api.put("/print/settings", data).then(r => r.data.data),
};
