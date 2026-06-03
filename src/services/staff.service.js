import api from "@/lib/axios";

export const staffService = {
  getAll: (params = {})        => api.get("/users", { params }).then(r => r.data),
  getById: (id)                => api.get(`/users/${id}`).then(r => r.data.data),
  create: (data)               => api.post("/users", data).then(r => r.data.data),
  update: (id, data)           => api.put(`/users/${id}`, data).then(r => r.data.data),
  delete: (id)                 => api.delete(`/users/${id}`).then(r => r.data),
  updateStatus: (id, status)   => api.patch(`/users/${id}/status`, { status }).then(r => r.data.data),
  updateRole: (id, roleId)     => api.patch(`/users/${id}/role`, { roleId }).then(r => r.data.data),
};
