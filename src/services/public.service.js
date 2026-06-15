/**
 * public.service.js — unauthenticated customer-facing API calls
 */
import axios from "axios";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const pub = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 35000,
});

/** GET /tables/qr/:qrCodeId — validate QR, returns table info + isOccupied */
export async function validateQr(qrCodeId) {
  const { data } = await pub.get(`/tables/qr/${qrCodeId}`);
  return data.data;
}

/**
 * POST /tables/check-in
 * Body: { qrCodeId, tableId, existingSessionId? }
 * - If existingSessionId matches DB → reconnect (same sessionId returned)
 * - If table free → new session created
 * - If occupied by someone else → 409 TABLE_OCCUPIED
 */
export async function checkInGuest({ qrCodeId, tableId, existingSessionId = null }) {
  const { data } = await pub.post("/tables/check-in", {
    qrCodeId,
    tableId,
    existingSessionId,
  });
  return data.data; // { sessionId, tableId, tableNumber, reconnected }
}

/** GET /menu/public — full menu with categories + items */
export async function getPublicMenu() {
  const { data } = await pub.get("/menu/public");
  return data.data;
}

/** POST /orders/public — place order with sessionId for security */
export async function placePublicOrder(payload) {
  const { data } = await pub.post("/orders/public", payload);
  return data.data;
}

/** GET /orders/public/:orderNumber/status — full order detail for tracking */
export async function getPublicOrderStatus(orderNumber) {
  const { data } = await pub.get(`/orders/public/${orderNumber}/status`);
  return data.data;
}

/**
 * GET /orders/public/history?email=... — customer's past orders by email
 * No auth required. Used on tracking page to show order history.
 */
export async function getOrdersByEmail(email) {
  const { data } = await pub.get("/orders/public/history", {
    params: { email },
  });
  return data.data;
}
