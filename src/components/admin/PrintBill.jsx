"use client";
/**
 * PrintBill — opens a print window with dynamic cafe + customer details.
 * Props:
 *   cafe: { name, address, gstin, phone }
 *   bill: { id, orderId, table, date, customerName, customerPhone, customerEmail,
 *           amount (subtotal), cgst, sgst, discount, tax, total, paymentMode }
 */
import { useEffect } from "react";

export default function PrintBill({ cafe = {}, bill, onClose }) {
  const cafeName    = cafe.name    || "Beanstalk Cafe";
  const cafeAddress = cafe.address || "";
  const cafePhone   = cafe.phone   || "";
  const cafeGstin   = cafe.gstin   || "";

  const discountAmt = parseFloat(bill.discount || 0);

  useEffect(() => {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Bill — ${bill.id}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Courier New', monospace;
      font-size: 12px;
      width: 80mm;
      margin: 0 auto;
      padding: 8px;
      color: #000;
    }
    .center { text-align: center; }
    .bold   { font-weight: bold; }
    .big    { font-size: 15px; font-weight: bold; }
    .small  { font-size: 10px; color: #444; }
    .dash   { border-top: 1px dashed #000; margin: 6px 0; }
    .row    { display: flex; justify-content: space-between; margin: 2px 0; }
    .section-title { font-weight: bold; font-size: 11px; margin: 4px 0 2px; text-transform: uppercase; letter-spacing: 0.5px; }
    .total-row { font-weight: bold; font-size: 13px; }
    .tag    { background: #000; color: #fff; padding: 2px 6px; border-radius: 2px; font-size: 10px; display: inline-block; margin-top: 4px; }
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
  <div class="row"><span>Order</span><span>${bill.orderId || "—"}</span></div>
  <div class="row"><span>Table</span><span>Table ${bill.table}</span></div>
  <div class="row"><span>Date</span><span>${bill.date}</span></div>

  <div class="dash"></div>

  <!-- Customer Details -->
  ${bill.customerName || bill.customerPhone || bill.customerEmail ? `
  <p class="section-title">Customer Details</p>
  ${bill.customerName  ? `<div class="row"><span>Name</span><span class="bold">${bill.customerName}</span></div>` : ""}
  ${bill.customerPhone ? `<div class="row"><span>Mobile</span><span>${bill.customerPhone}</span></div>` : ""}
  ${bill.customerEmail ? `<div class="row"><span>Email</span><span style="font-size:10px">${bill.customerEmail}</span></div>` : ""}
  <div class="dash"></div>
  ` : ""}

  <!-- Items header -->
  <div class="row bold">
    <span>Item</span>
    <span>Amt</span>
  </div>
  <div class="dash"></div>

  <!-- No individual items in PrintBill (full detail in billing drawer) -->
  <!-- Subtotal row serves as summary -->
  <div class="row"><span>Subtotal</span><span>&#8377;${bill.amount}</span></div>
  ${discountAmt > 0 ? `<div class="row"><span>Discount</span><span>-&#8377;${discountAmt.toFixed(0)}</span></div>` : ""}
  <div class="row"><span>CGST (2.5%)</span><span>&#8377;${bill.cgst}</span></div>
  <div class="row"><span>SGST (2.5%)</span><span>&#8377;${bill.sgst}</span></div>

  <div class="dash"></div>

  <div class="row total-row">
    <span>TOTAL</span>
    <span>&#8377;${bill.total}</span>
  </div>

  <div class="dash"></div>

  <div class="center" style="margin-top:6px;">
    <span class="tag">Paid via ${bill.paymentMode}</span>
  </div>

  <div class="dash" style="margin-top:8px;"></div>
  <div class="center small">
    <p>Thank you for visiting ${cafeName}!</p>
    <p>Come back and meet the cats again 🐱</p>
    <p style="margin-top:4px;font-size:9px;">** Computer generated bill **</p>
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
  }, [bill, cafe, onClose]);   // eslint-disable-line

  return null; // Renders nothing — effect opens print window immediately
}
