import api from "@/lib/axios";

export const menuService = {
  // ── Categories ──────────────────────────────────────────────────────────────
  getCategories:  ()           => api.get("/menu/categories").then(r => r.data.data),
  createCategory: (data)       => api.post("/menu/categories", data).then(r => r.data.data),
  updateCategory: (id, data)   => api.put(`/menu/categories/${id}`, data).then(r => r.data.data),
  deleteCategory: (id)         => api.delete(`/menu/categories/${id}`).then(r => r.data),

  // ── Menu Items ───────────────────────────────────────────────────────────────
  getItems:   (params = {}) => api.get("/menu/items", { params }).then(r => r.data),
  getItemById:(id)          => api.get(`/menu/items/${id}`).then(r => r.data.data),

  /**
   * Create — always multipart (image may be present)
   */
  createItem: (formData)    => api.post("/menu/items", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then(r => r.data.data),

  /**
   * Update — send FormData if image attached, plain JSON otherwise.
   * This avoids multer parsing issues when there is no file.
   */
  updateItem: (id, data, imageFile) => {
    if (imageFile) {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== null) fd.append(k, v); });
      fd.append("image", imageFile);
      return api.put(`/menu/items/${id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      }).then(r => r.data.data);
    }
    // No image — send as JSON
    return api.put(`/menu/items/${id}`, data).then(r => r.data.data);
  },

  deleteItem:          (id) => api.delete(`/menu/items/${id}`).then(r => r.data),
  toggleAvailability:  (id) => api.patch(`/menu/items/${id}/toggle`).then(r => r.data.data),
};
