import api from "@/lib/axios";
import Cookies from "js-cookie";

const COOKIE_OPTS = { expires: 1 / 96, sameSite: "lax" }; // 15 min

export const authService = {
  async login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    const { accessToken, user } = data.data;
    Cookies.set("accessToken", accessToken, COOKIE_OPTS);
    Cookies.set("user", JSON.stringify(user), { expires: 7 });
    return user;
  },

  async logout() {
    try { await api.post("/auth/logout"); } catch {}
    Cookies.remove("accessToken");
    Cookies.remove("user");
  },

  async getMe() {
    const { data } = await api.get("/auth/me");
    return data.data;
  },

  async changePassword(currentPassword, newPassword, confirmPassword) {
    const { data } = await api.post("/auth/change-password", {
      currentPassword, newPassword, confirmPassword,
    });
    return data;
  },

  async forgotPassword(email) {
    const { data } = await api.post("/auth/forgot-password", { email });
    return data;
  },

  async resetPassword(token, password, confirmPassword) {
    const { data } = await api.post("/auth/reset-password", { token, password, confirmPassword });
    return data;
  },

  getStoredUser() {
    try {
      const u = Cookies.get("user");
      return u ? JSON.parse(u) : null;
    } catch { return null; }
  },

  isAuthenticated() {
    return !!Cookies.get("accessToken");
  },
};
