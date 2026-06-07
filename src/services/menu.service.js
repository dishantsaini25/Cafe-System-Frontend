import api from "@/lib/axios";

export const menuService = {
  // ── Categories ──────────────────────────────────────────────────────────────
  getCategories:  ()         => api.get("/menu/categories").then(r => r.data.data),
  createCategory: (data)     => api.post("/menu/categories", data).then(r => r.data.data),
  updateCategory: (id, data) => api.put(`/menu/categories/${id}`, data).then(r => r.data.data),
  deleteCategory: (id)       => api.delete(`/menu/categories/${id}`).then(r => r.data),

  // ── Menu Items ───────────────────────────────────────────────────────────────
  getItems:   (params = {}) => api.get("/menu/items", { params }).then(r => r.data),
  getItemById:(id)          => api.get(`/menu/items/${id}`).then(r => r.data.data),

  /**
   * Both create and update accept a plain FormData object.
   * Caller is responsible for building the FormData correctly.
   */
  createItem: (formData) => api.post("/menu/items", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then(r => r.data.data),

  updateItem: (id, formData) => api.put(`/menu/items/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then(r => r.data.data),

  deleteItem:         (id) => api.delete(`/menu/items/${id}`).then(r => r.data),
  toggleAvailability: (id) => api.patch(`/menu/items/${id}/toggle`).then(r => r.data.data),
};
