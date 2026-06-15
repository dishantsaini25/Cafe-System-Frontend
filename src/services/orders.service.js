import api from "@/lib/axios";

export const ordersService = {
  getAll:        (params = {})            => api.get("/orders", { params }).then(r => r.data),
  getLive:       ()                       => api.get("/orders/live").then(r => r.data.data),
  getById:       (id)                     => api.get(`/orders/${id}`).then(r => r.data.data),
  getTimeline:   (id)                     => api.get(`/orders/${id}/timeline`).then(r => r.data.data),
  create:        (data)                   => api.post("/orders", data).then(r => r.data.data),
  updateStatus:  (id, status, note)       => api.patch(`/orders/${id}/status`, { status, note }).then(r => r.data.data),
  cancel:        (id)                     => api.delete(`/orders/${id}`).then(r => r.data.data),
  /** Get full order history by customer phone — for admin panel */
  getByPhone:    (phone)                  => api.get(`/orders/by-phone/${encodeURIComponent(phone)}`).then(r => r.data.data),
};
