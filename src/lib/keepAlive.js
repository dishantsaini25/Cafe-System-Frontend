"use client";

/**
 * keepAlive.js
 * Pings the Render backend every 13 minutes to prevent it from
 * sleeping (Render free tier sleeps after 15 min of inactivity).
 *
 * Usage: call startKeepAlive() once in the root admin layout.
 * It uses the /health endpoint which requires no auth.
 */

const PING_URL = `${process.env.NEXT_PUBLIC_API_URL?.replace("/api/v1", "") || "http://localhost:5000"}/health`;
const INTERVAL_MS = 13 * 60 * 1000; // 13 minutes

let intervalId = null;

export function startKeepAlive() {
  if (typeof window === "undefined") return; // server-side — skip
  if (intervalId) return; // already running

  const ping = async () => {
    try {
      await fetch(PING_URL, { method: "GET", cache: "no-store" });
    } catch {
      // silent — just a keep-alive ping
    }
  };

  // Ping immediately on call, then every 13 min
  ping();
  intervalId = setInterval(ping, INTERVAL_MS);
}

export function stopKeepAlive() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
