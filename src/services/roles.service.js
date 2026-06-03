import api from "@/lib/axios";

export const rolesService = {
  getAll: ()                        => api.get("/roles").then(r => r.data.data),
  getById: (id)                     => api.get(`/roles/${id}`).then(r => r.data.data),
  getPermissions: ()                => api.get("/roles/permissions").then(r => r.data.data),
  create: (data)                    => api.post("/roles", data).then(r => r.data.data),
  update: (id, data)                => api.put(`/roles/${id}`, data).then(r => r.data.data),
  delete: (id)                      => api.delete(`/roles/${id}`).then(r => r.data),
};
