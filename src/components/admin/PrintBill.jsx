"use client";
/**
 * PrintBill — opens a system print dialog with 80mm thermal layout.
 *
 * Props:
 *   cafe: { name, address, gstin, phone }
 *   bill: {
 *     id, orderId, table, date,
 *     customerName, customerPhone, customerEmail,
 *     items: [{ itemName, itemPrice, quantity }],
 *     amount (subtotal), cgst, sgst, discount, tax, total,
 *     paymentMode
 *   }
 *   onClose: () => void
 */
import { useEffect } from "react";

export default function PrintBill({ cafe = {}, bill, onClose }) {
  const cafeName    = cafe.name    || "Cafe";
  const cafeAddress = cafe.address || "";
  const cafePhone   = cafe.phone   || "";
  const cafeGstin   = cafe.gstin   || "";
  const discountAmt = parseFloat(bill.discount || 0);

  // Build items rows HTML
  const itemsHtml = Array.isArray(bill.items) && bill.items.length > 0
    ? bill.items.map((item) => {
        const qty   = item.quantity || 1;
        const price = parseFloat(item.itemPrice || 0);
        const amt   = (price * qty).toFixed(0);
        return `
          <tr>
            <td style="padding:2px 4px 2px 0;">${item.itemName || "-"}</td>
            <td style="text-align:center;padding:2px 4px;">${qty}</td>
            <td style="text-align:right;padding:2px 0 2px 4px;">Rs.${price.toFixed(0)}</td>
            <td style="text-align:right;padding:2px 0 2px 4px;">Rs.${amt}</td>
          </tr>`;
      }).join("")
    : `<tr><td colspan="4" style="text-align:center;padding:6px 0;color:#888;">—</td></tr>`;

  useEffect(() => {
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Bill — ${bill.id}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Courier New', Courier, monospace;
      font-size: 11px;
      width: 80mm;
      margin: 0 auto;
      padding: 8px 10px;
      color: #000;
    }
    .center { text-align: center; }
    .bold   { font-weight: bold; }
    .big    { font-size: 14px; font-weight: bold; letter-spacing: 1px; }
    .small  { font-size: 10px; color: #444; }
    .dash   { border-top: 1px dashed #000; margin: 5px 0; }
    .row    { display: flex; justify-content: space-between; margin: 2px 0; }
    .section-title { font-weight: bold; font-size: 10px; margin: 3px 0 2px; text-transform: uppercase; letter-spacing: 0.5px; }
    .total-row { font-weight: bold; font-size: 13px; }
    .tag    { background: #000; color: #fff; padding: 2px 6px; border-radius: 2px; font-size: 10px; display: inline-block; margin-top: 4px; }
    table   { width: 100%; border-collapse: collapse; }
    th      { font-weight: bold; border-bottom: 1px dashed #000; padding: 3px 0; font-size: 10px; }
    td      { font-size: 10px; vertical-align: top; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>

  <!-- Cafe Header -->
  <div class="center">
    <p class="big">${cafeName.toUpperCase()}</p>
    ${cafeAddress ? `<p class="small">${cafeAddress}</p>` : ""}
    ${cafePhone   ? `<p class="small">Tel: ${cafePhone}</p>` : ""}
    ${cafeGstin   ? `<p class="small">GSTIN: ${cafeGstin}</p>` : ""}
  </div>

  <div class="dash"></div>

  <!-- Bill Info -->
  <div class="row"><span>Bill No</span><span class="bold">${bill.id}</span></div>
  <div class="row"><span>Order</span><span>${bill.orderId || "-"}</span></div>
  <div class="row"><span>Table</span><span>Table ${bill.table}</span></div>
  <div class="row"><span>Date</span><span>${bill.date}</span></div>

  <div class="dash"></div>

  <!-- Customer Details -->
  ${(bill.customerName || bill.customerPhone || bill.customerEmail) ? `
  <p class="section-title">Customer Details</p>
  ${bill.customerName  ? `<div class="row"><span>Name</span><span class="bold">${bill.customerName}</span></div>` : ""}
  ${bill.customerPhone ? `<div class="row"><span>Mobile</span><span>${bill.customerPhone}</span></div>` : ""}
  ${bill.customerEmail ? `<div class="row"><span>Email</span><span style="font-size:9px">${bill.customerEmail}</span></div>` : ""}
  <div class="dash"></div>
  ` : ""}

  <!-- Items table -->
  <table>
    <thead>
      <tr>
        <th style="text-align:left;">Item</th>
        <th style="text-align:center;width:24px;">Qty</th>
        <th style="text-align:right;width:48px;">Rate</th>
        <th style="text-align:right;width:48px;">Amt</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
  </table>

  <div class="dash"></div>

  <!-- Totals -->
  <div class="row"><span>Subtotal</span><span>Rs.${bill.amount}</span></div>
  ${discountAmt > 0 ? `<div class="row"><span>Discount</span><span>-Rs.${discountAmt.toFixed(0)}</span></div>` : ""}
  <div class="row"><span>CGST (2.5%)</span><span>Rs.${bill.cgst}</span></div>
  <div class="row"><span>SGST (2.5%)</span><span>Rs.${bill.sgst}</span></div>

  <div class="dash"></div>

  <div class="row total-row">
    <span>TOTAL</span>
    <span>Rs.${bill.total}</span>
  </div>

  <div class="dash"></div>

  <div class="center" style="margin-top:5px;">
    <span class="tag">Paid via ${bill.paymentMode}</span>
  </div>

  <div class="dash" style="margin-top:8px;"></div>
  <div class="center small">
    <p>Thank you for visiting ${cafeName}!</p>
    <p style="margin-top:3px;font-size:9px;">** Computer generated bill **</p>
  </div>

</body>
</html>`;

    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => { win.print(); win.close(); }, 400);
    }
    onClose();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
