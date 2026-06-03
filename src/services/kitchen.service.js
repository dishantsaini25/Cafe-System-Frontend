import api from "@/lib/axios";

export const kitchenService = {
  getOrders: ()    => api.get("/kitchen/orders").then(r => r.data.data),
  accept: (id)     => api.patch(`/kitchen/${id}/accept`).then(r => r.data.data),
  markReady: (id)  => api.patch(`/kitchen/${id}/ready`).then(r => r.data.data),
};
