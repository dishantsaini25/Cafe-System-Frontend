/**
 * public.service.js
 * API calls that do NOT require authentication — used by QR-scanned customers.
 * Uses plain axios (not the interceptor-wrapped `api`) so there's
 * no accidental redirect-to-login on these unauthenticated routes.
 */

import axios from "axios";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const pub = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 35000, // Render free tier cold start can take ~30s
});

/* ── Tables ──────────────────────────────────────────────────────────────── */

/**
 * Validate a QR code and get the table details.
 * GET /tables/qr/:qrCodeId
 * Returns: { id, number, capacity, area, status, isOccupied, hasSession }
 */
export async function validateQr(qrCodeId) {
  const { data } = await pub.get(`/tables/qr/${qrCodeId}`);
  return data.data;
}

/**
 * Check in a guest to a table — generates a sessionId.
 * POST /tables/check-in
 * Body: { qrCodeId, tableId }
 * Returns: { sessionId, tableId, tableNumber }
 * Throws 409 if table already occupied by another session.
 */
export async function checkInGuest({ qrCodeId, tableId }) {
  const { data } = await pub.post("/tables/check-in", { qrCodeId, tableId });
  return data.data; // { sessionId, tableId, tableNumber }
}

/* ── Menu ────────────────────────────────────────────────────────────────── */

/**
 * Fetch the full public menu (no auth).
 * GET /menu/public
 * Returns: Array of categories, each with nested menuItems[]
 * Shape: [{ id, name, sortOrder, menuItems: [{ id, name, price, description, imageUrl, tags, isAvailable }] }]
 */
export async function getPublicMenu() {
  const { data } = await pub.get("/menu/public");
  return data.data;
}

/* ── Orders ──────────────────────────────────────────────────────────────── */

/**
 * Place an order from a QR-scanned table (no auth).
 * POST /orders/public
 * Body: { tableId, qrCodeId, customerName?, notes?, items[] }
 * Returns: { orderId, orderNumber, tableNumber, status, subtotal, tax, total, estimatedTime }
 */
export async function placePublicOrder(payload) {
  const { data } = await pub.post("/orders/public", payload);
  return data.data;
}

/**
 * Poll order status (no auth) — full detail for tracking page.
 * GET /orders/public/:orderNumber/status
 */
export async function getPublicOrderStatus(orderNumber) {
  const { data } = await pub.get(`/orders/public/${orderNumber}/status`);
  return data.data;
}
