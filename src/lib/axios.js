"use client";

import axios from "axios";
import Cookies from "js-cookie";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://cafe-system-backend-9hw2.onrender.com/api/v1";

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
  // Render free tier cold starts can take ~30s — give it enough time
  timeout: 35000,
});

// ── Request interceptor: attach access token ──────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor ──────────────────────────────────────────────────────
let isRefreshing = false;
let failedQueue  = [];

function processQueue(error, token = null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
}

/**
 * Auto-retry on 503 (Render cold start waking up).
 * Waits 3s then retries once — covers the ~2-5s warm-up window.
 */
function shouldRetry(error, config) {
  return (
    error.response?.status === 503 &&
    !config._retried503
  );
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // ── 503 retry (Render cold start) ──────────────────────────────────────
    if (shouldRetry(error, original)) {
      original._retried503 = true;
      await sleep(4000); // wait 4s for Render to wake up
      return api(original);
    }

    // ── 401 token refresh ──────────────────────────────────────────────────
    if (
      error.response?.status === 401 &&
      !original._retry &&
      error.response?.data?.code !== "INVALID_CREDENTIALS"
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry  = true;
      isRefreshing     = true;

      try {
        const { data } = await axios.post(
          `${API_BASE}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = data.data.accessToken;
        Cookies.set("accessToken", newToken, { expires: 1 / 96 }); // 15 min
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        original.headers.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);
        return api(original);
      } catch (refreshError) {
        processQueue(refreshError, null);
        Cookies.remove("accessToken");
        Cookies.remove("user");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
