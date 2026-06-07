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
  createItem: (formData) => api.post("/menu/items", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then(r => r.data.data),

  /**
   * Update — always send as multipart/form-data so the image
   * field is properly parsed by multer on the backend.
   * Accepts either a plain FormData object (from admin page)
   * or (id, plainData, imageFile) style call.
   */
  updateItem: (id, dataOrFormData, imageFile) => {
    let fd;

    if (dataOrFormData instanceof FormData) {
      // Admin page already built a FormData — use it directly
      fd = dataOrFormData;
    } else {
      // Called with plain object + optional separate file
      fd = new FormData();
      Object.entries(dataOrFormData || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null) fd.append(k, v);
      });
      if (imageFile) fd.append("image", imageFile);
    }

    return api.put(`/menu/items/${id}`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then(r => r.data.data);
  },

  deleteItem:          (id) => api.delete(`/menu/items/${id}`).then(r => r.data),
  toggleAvailability:  (id) => api.patch(`/menu/items/${id}/toggle`).then(r => r.data.data),
};
