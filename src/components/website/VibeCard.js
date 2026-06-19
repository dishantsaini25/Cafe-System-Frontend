/**
 * VibeCard.js — generates a branded Instagram-ready image on an HTML5 Canvas
 *
 * Returns a PNG data URL (base64) that can be:
 *   - Downloaded directly
 *   - Shared via Web Share API (mobile)
 *   - Opened in a new tab
 *
 * No server required — 100% client-side.
 */

export async function generateVibeCard({ orderNumber, tableNumber, customerName, items, total }) {
  // Canvas dimensions: 1080×1920 (Instagram Stories aspect ratio 9:16)
  const W = 1080;
  const H = 1920;

  const canvas = document.createElement("canvas");
  canvas.width  = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // ── Background gradient ──────────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0,   "#0a0603");
  bg.addColorStop(0.4, "#1a0d04");
  bg.addColorStop(1,   "#0d0805");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // ── Decorative top arc (amber glow) ─────────────────────────────────────
  const glow = ctx.createRadialGradient(W / 2, -100, 50, W / 2, -100, 700);
  glow.addColorStop(0,   "rgba(201,146,42,0.25)");
  glow.addColorStop(0.6, "rgba(212,98,42,0.08)");
  glow.addColorStop(1,   "rgba(10,6,3,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 800);

  // ── Bottom arc glow ──────────────────────────────────────────────────────
  const glow2 = ctx.createRadialGradient(W / 2, H + 100, 100, W / 2, H + 100, 700);
  glow2.addColorStop(0,   "rgba(212,98,42,0.2)");
  glow2.addColorStop(1,   "rgba(10,6,3,0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, H - 600, W, 600);

  // ── Paw print watermark (subtle) ────────────────────────────────────────
  ctx.font        = "bold 320px serif";
  ctx.fillStyle   = "rgba(201,146,42,0.04)";
  ctx.textAlign   = "center";
  ctx.fillText("🐾", W / 2, H / 2 + 160);

  // ── Top border line ──────────────────────────────────────────────────────
  const lineGrad = ctx.createLinearGradient(0, 0, W, 0);
  lineGrad.addColorStop(0,   "rgba(201,146,42,0)");
  lineGrad.addColorStop(0.5, "rgba(201,146,42,0.8)");
  lineGrad.addColorStop(1,   "rgba(201,146,42,0)");
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth   = 2;
  ctx.beginPath();
  ctx.moveTo(80, 120);
  ctx.lineTo(W - 80, 120);
  ctx.stroke();

  // ── Cat emoji ────────────────────────────────────────────────────────────
  ctx.font      = "140px serif";
  ctx.textAlign = "center";
  ctx.fillText("🐱", W / 2, 300);

  // ── Cafe name ────────────────────────────────────────────────────────────
  ctx.font        = "bold 88px Georgia, serif";
  ctx.fillStyle   = "#c9922a";
  ctx.textAlign   = "center";
  ctx.letterSpacing = "8px";
  ctx.fillText("BEANSTALK", W / 2, 420);

  ctx.font      = "44px Georgia, serif";
  ctx.fillStyle = "rgba(201,146,42,0.65)";
  ctx.fillText("CAT CAFÉ · JAIPUR", W / 2, 490);

  // ── Divider ──────────────────────────────────────────────────────────────
  ctx.strokeStyle = "rgba(201,146,42,0.3)";
  ctx.lineWidth   = 1;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(160, 550);
  ctx.lineTo(W - 160, 550);
  ctx.stroke();
  ctx.setLineDash([]);

  // ── "I'm chilling at" tagline ────────────────────────────────────────────
  ctx.font      = "italic 52px Georgia, serif";
  ctx.fillStyle = "rgba(245,239,230,0.55)";
  ctx.textAlign = "center";
  ctx.fillText("I'm chilling at Beanstalk 🐾", W / 2, 660);

  // ── Customer name ────────────────────────────────────────────────────────
  if (customerName) {
    ctx.font      = "bold 72px Georgia, serif";
    ctx.fillStyle = "#f5efe6";
    ctx.textAlign = "center";
    ctx.fillText(customerName, W / 2, 780);
  }

  // ── Table badge ──────────────────────────────────────────────────────────
  const badgeY = customerName ? 870 : 780;
  ctx.beginPath();
  roundRect(ctx, W / 2 - 140, badgeY - 52, 280, 72, 36);
  ctx.fillStyle = "rgba(201,146,42,0.15)";
  ctx.fill();
  ctx.strokeStyle = "rgba(201,146,42,0.4)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font      = "bold 36px Georgia, serif";
  ctx.fillStyle = "#c9922a";
  ctx.textAlign = "center";
  ctx.fillText(`Table ${tableNumber}`, W / 2, badgeY + 10);

  // ── Items section ────────────────────────────────────────────────────────
  const itemsStartY = badgeY + 130;
  ctx.font      = "bold 36px sans-serif";
  ctx.fillStyle = "rgba(201,146,42,0.6)";
  ctx.textAlign = "center";
  ctx.fillText("TODAY'S ORDER", W / 2, itemsStartY);

  // Items list (max 5)
  const displayItems = (items || []).slice(0, 5);
  let itemY = itemsStartY + 70;

  for (const item of displayItems) {
    ctx.font      = "44px Georgia, serif";
    ctx.fillStyle = "#f5efe6";
    ctx.textAlign = "center";
    const text = `${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.name}`;
    ctx.fillText(text, W / 2, itemY);
    itemY += 70;
  }

  if (items?.length > 5) {
    ctx.font      = "italic 36px Georgia, serif";
    ctx.fillStyle = "rgba(168,144,112,0.6)";
    ctx.textAlign = "center";
    ctx.fillText(`+${items.length - 5} more items`, W / 2, itemY);
    itemY += 60;
  }

  // ── Total ────────────────────────────────────────────────────────────────
  itemY += 40;
  ctx.font      = "bold 68px Georgia, serif";
  ctx.fillStyle = "#c9922a";
  ctx.textAlign = "center";
  ctx.fillText(`Rs.${Math.round(total)}`, W / 2, itemY);

  // ── Order number ─────────────────────────────────────────────────────────
  itemY += 80;
  ctx.font      = "32px monospace";
  ctx.fillStyle = "rgba(168,144,112,0.5)";
  ctx.textAlign = "center";
  ctx.fillText(`#${orderNumber}`, W / 2, itemY);

  // ── Bottom divider ───────────────────────────────────────────────────────
  const bottomY = H - 250;
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth   = 2;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(80, bottomY);
  ctx.lineTo(W - 80, bottomY);
  ctx.stroke();

  // ── Instagram handle + hashtag ───────────────────────────────────────────
  ctx.font      = "bold 44px sans-serif";
  ctx.fillStyle = "rgba(201,146,42,0.8)";
  ctx.textAlign = "center";
  ctx.fillText("@beanstalk.cafe.jaipur", W / 2, bottomY + 90);

  ctx.font      = "36px sans-serif";
  ctx.fillStyle = "rgba(168,144,112,0.5)";
  ctx.fillText("#BeanstalkCafe #CatCafe #Jaipur", W / 2, bottomY + 155);

  // ── Bottom border line ───────────────────────────────────────────────────
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth   = 2;
  ctx.beginPath();
  ctx.moveTo(80, H - 80);
  ctx.lineTo(W - 80, H - 80);
  ctx.stroke();

  return canvas.toDataURL("image/png");
}

/** Helper: draw rounded rect (no Path2D roundRect for older browsers) */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
