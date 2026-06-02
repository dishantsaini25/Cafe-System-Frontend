// src/components/admin/PrintBill.js
"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function PrintBill({ bill, onClose }) {
  const printRef = useRef();

  useEffect(() => {
    const printContent = printRef.current.innerHTML;
    const originalTitle = document.title;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head><title>Print Bill</title><style>
          body { font-family: monospace; width: 80mm; margin: 0 auto; padding: 10px; }
          .header { text-align: center; border-bottom: 1px dashed #000; margin-bottom: 10px; }
          .items { width: 100%; margin: 10px 0; }
          .items td { padding: 4px 0; }
          .total { border-top: 1px dashed #000; margin-top: 10px; padding-top: 5px; }
          .footer { text-align: center; margin-top: 15px; font-size: 12px; }
          @media print { body { margin: 0; } }
        </style></head>
        <body>${printContent}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
    printWindow.close();
    onClose();
  }, [bill, onClose]);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg max-w-sm w-full mx-4">
        <div className="p-4 border-b flex justify-between">
          <h3 className="font-bold">Print Preview</h3>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <div ref={printRef} className="p-4" style={{ fontFamily: "monospace" }}>
          <div className="header">
            <h2>Cafe Delight</h2>
            <p>123 Coffee Street, Foodville</p>
            <p>GST: 22AAAAA0000A1Z</p>
            <p>Bill: {bill.id}</p>
          </div>
          <table className="items">
            <tbody>
              <tr><td>Order ID</td><td align="right">{bill.orderId}</td></tr>
              <tr><td>Table</td><td align="right">{bill.table}</td></tr>
              <tr><td>Date</td><td align="right">{bill.date}</td></tr>
              <tr><td colSpan="2"><hr /></td></tr>
              <tr><td>Subtotal</td><td align="right">₹{bill.amount}</td></tr>
              <tr><td>Tax (GST)</td><td align="right">₹{bill.tax}</td></tr>
              <tr className="total"><td><strong>TOTAL</strong></td><td align="right"><strong>₹{bill.total}</strong></td></tr>
              <tr><td>Payment</td><td align="right">{bill.paymentMode}</td></tr>
            </tbody>
          </table>
          <div className="footer">
            <p>Thank you! Visit again.</p>
            <p>** Bill is system generated **</p>
          </div>
        </div>
      </div>
    </div>
  );
}