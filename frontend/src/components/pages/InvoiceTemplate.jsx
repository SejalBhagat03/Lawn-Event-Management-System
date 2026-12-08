import React from "react";

const invoiceBranding = {
  businessName: import.meta.env.VITE_INVOICE_BUSINESS_NAME || 'Utopia Lawn Management',
  businessAddress: import.meta.env.VITE_INVOICE_BUSINESS_ADDRESS || 'Configure your business address before issuing invoices',
  gstin: import.meta.env.VITE_INVOICE_GSTIN || 'Not configured',
  bankAccountName: import.meta.env.VITE_INVOICE_BANK_ACCOUNT_NAME || 'Not configured',
  bankAccountNumber: import.meta.env.VITE_INVOICE_BANK_ACCOUNT_NUMBER || 'Not configured',
  bankIfsc: import.meta.env.VITE_INVOICE_BANK_IFSC || 'Not configured',
  bankName: import.meta.env.VITE_INVOICE_BANK_NAME || 'Not configured',
};

function numberToWords(num) {
  const ones = ["", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN",
    "EIGHT", "NINE", "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN",
    "FIFTEEN", "SIXTEEN", "SEVENTEEN", "EIGHTEEN", "NINETEEN"];
  const tens = ["", "", "TWENTY", "THIRTY", "FORTY", "FIFTY", "SIXTY", "SEVENTY", "EIGHTY", "NINETY"];
  if (num === 0) return "ZERO";
  if (num < 20) return ones[num];
  if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? " " + ones[num % 10] : "");
  if (num < 1000) return ones[Math.floor(num / 100)] + " HUNDRED" + (num % 100 ? " " + numberToWords(num % 100) : "");
  if (num < 100000) return numberToWords(Math.floor(num / 1000)) + " THOUSAND" + (num % 1000 ? " " + numberToWords(num % 1000) : "");
  if (num < 10000000) return numberToWords(Math.floor(num / 100000)) + " LAKH" + (num % 100000 ? " " + numberToWords(num % 100000) : "");
  return numberToWords(Math.floor(num / 10000000)) + " CRORE" + (num % 10000000 ? " " + numberToWords(num % 10000000) : "");
}

export default function InvoiceTemplate({ invoiceData, onPrint, onBack, isPrintMode }) {
  if (!invoiceData) return null;

  const isPakka = invoiceData.invoiceType === 'pakka';
  
  const base = parseFloat(invoiceData.baseAmount || 0);
  const gstRate = parseFloat(invoiceData.gstRate || 18);
  const gst = parseFloat(invoiceData.gstTotal || 0);
  const discount = parseFloat(invoiceData.discount || 0);
  const total = parseFloat(invoiceData.finalAmount || (base + gst - discount));
  const cgst = gst / 2;
  const sgst = gst / 2;

  const totalWords = numberToWords(Math.round(total)) + " RUPEES ONLY";
  
  const dateStr = invoiceData.issued
    ? new Date(invoiceData.issued).toLocaleDateString("en-IN", {
        day: "2-digit", month: "long", year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit", month: "long", year: "numeric",
      });

  const shortDateStr = invoiceData.issued
    ? new Date(invoiceData.issued).toLocaleDateString("en-IN")
    : new Date().toLocaleDateString("en-IN");

  const handlePrint = onPrint || (() => window.print());

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .inv-page-bg { padding: 0 !important; background: #ffffff !important; }
          .inv-wrapper { box-shadow: none !important; border-radius: 0 !important; border: none !important; width: 100% !important; max-width: none !important; }
          .sidebar, .navbar, .nav, .page-wrap, .modal-header, .d-print-none { display: none !important; }
        }

        .inv-page-bg {
          min-height: 100vh;
          background: #f0f2f8;
          padding: 32px 20px;
          font-family: 'Nunito', sans-serif;
        }

        /* ACTIONS */
        .inv-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          max-width: 880px;
          margin: 0 auto 20px;
        }
        .inv-btn {
          padding: 9px 20px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Nunito', sans-serif;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
          border: none;
        }
        .inv-btn-ghost {
          background: #fff;
          color: #1e2752;
          border: 1.5px solid #d4d9ee;
        }
        .inv-btn-ghost:hover { background: #f0f2f8; }
        .inv-btn-outline {
          background: transparent;
          color: #1e2752;
          border: 1.5px solid #1e2752;
        }
        .inv-btn-outline:hover { background: #eef0fa; }
        .inv-btn-primary {
          background: linear-gradient(135deg, #c9a227, #f0c950);
          color: #0f1535;
        }
        .inv-btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 16px rgba(201,162,39,.35);
        }

        /* WRAPPER */
        .inv-wrapper {
          max-width: 880px;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #dde1f0;
          box-shadow: 0 4px 32px rgba(10,22,80,.10);
          position: relative;
        }

        /* Kaccha Watermark */
        .inv-watermark {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%) rotate(-45deg);
          font-size: 80px; font-weight: 900;
          color: rgba(0,0,0,0.03); pointer-events: none;
          white-space: nowrap; z-index: 0;
          text-transform: uppercase; letter-spacing: 10px;
        }

        /* HEADER - navy band */
        .inv-header {
          background: linear-gradient(135deg, #1e2752 0%, #0f1535 100%);
          padding: 28px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
          z-index: 1;
        }
        .inv-header::before {
          content: '';
          position: absolute;
          top: -40px; right: -40px;
          width: 220px; height: 220px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(240,201,80,0.10) 0%, transparent 70%);
          pointer-events: none;
        }
        .inv-title {
          font-family: 'Playfair Display', serif;
          font-size: 36px;
          color: #ffffff;
          letter-spacing: -0.5px;
          line-height: 1;
        }
        .inv-title-sub {
          font-size: 10.5px;
          color: rgba(255,255,255,0.45);
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-top: 5px;
        }
        .inv-logo {
          height: 52px;
          width: auto;
          object-fit: contain;
        }

        /* META ROW - light grey */
        .inv-meta {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          background: #f7f8fc;
          border-bottom: 1.5px solid #e8ecf5;
          z-index: 1;
          position: relative;
        }
        .inv-meta-item {
          padding: 14px 28px;
          border-right: 1.5px solid #e8ecf5;
        }
        .inv-meta-item:last-child { border-right: none; }
        .inv-meta-label {
          font-size: 9.5px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.9px;
          color: #8a9ab8;
          margin-bottom: 4px;
        }
        .inv-meta-value {
          font-size: 13.5px;
          font-weight: 700;
          color: #0f1535;
        }

        /* BODY */
        .inv-body {
          padding: 28px 36px;
          display: flex;
          flex-direction: column;
          gap: 24px;
          background: #ffffff;
          z-index: 1;
          position: relative;
        }

        /* BILLED - soft blue tint */
        .inv-billed {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .inv-billed-box {
          background: #ffffff;
          border: 1.5px solid #edf0f8;
          border-radius: 12px;
          padding: 20px;
          transition: all 0.2s ease;
        }
        .inv-billed-box:hover { border-color: #d4d9ee; box-shadow: 0 2px 12px rgba(10,22,80,0.04); }
        .inv-billed-title {
          font-size: 9.5px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #1e2752;
          margin-bottom: 10px;
        }
        .inv-billed-company {
          font-size: 14px;
          font-weight: 700;
          color: #0f1535;
          margin-bottom: 5px;
        }
        .inv-billed-box p {
          font-size: 12.5px;
          color: #3a4a6a;
          line-height: 1.65;
          margin: 0;
        }
        .inv-billed-meta {
          font-size: 11.5px;
          color: #8a9ab8;
          margin-top: 5px;
        }
        .inv-billed-meta span { color: #3a4a6a; font-weight: 600; }

        /* TABLE */
        .inv-table-wrap {
          border-radius: 12px;
          overflow: hidden;
          border: 1.5px solid #e2e6f3;
        }
        .inv-table {
          width: 100%;
          border-collapse: collapse;
        }
        /* navy header row */
        .inv-table thead tr {
          background: linear-gradient(90deg, #1e2752, #2a3570);
        }
        .inv-table thead th {
          padding: 10px 12px;
          font-size: 9.5px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.9px;
          color: #f0c950;
          text-align: left;
          border-bottom: none;
        }
        .inv-table thead th:not(:first-child) { text-align: right; }
        .inv-table tbody tr {
          background: #ffffff;
          border-bottom: 1.5px solid #edf0f8;
        }
        .inv-table tbody tr:last-child { border-bottom: none; }
        .inv-table tbody tr:nth-child(even) { background: #f9fafd; }
        .inv-table tbody td {
          padding: 12px 12px;
          font-size: 12px;
          color: #3a4a6a;
          vertical-align: top;
        }
        .inv-table tbody td:not(:first-child) { text-align: right; }
        .inv-item-name {
          font-size: 13.5px;
          font-weight: 700;
          color: #0f1535;
          margin-bottom: 3px;
        }
        .inv-item-sku {
          font-size: 10.5px;
          color: #8a9ab8;
          margin-bottom: 6px;
        }
        .inv-item-desc {
          font-size: 11.5px;
          color: #8a9ab8;
          line-height: 1.6;
          max-width: 380px;
        }

        /* FOOTER ROW */
        .inv-footer-row {
          display: flex;
          gap: 24px;
          align-items: flex-start;
        }
        .inv-left {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* Words */
        .inv-words {
          background: #f4f6fb;
          border: 1.5px solid #e2e6f3;
          border-radius: 12px;
          padding: 14px 18px;
        }
        .inv-words-label {
          font-size: 9.5px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: #8a9ab8;
          margin-bottom: 5px;
        }
        .inv-words-text {
          font-size: 12.5px;
          font-weight: 700;
          color: #0f1535;
          line-height: 1.5;
        }

        /* Bank */
        .inv-bank {
          background: #f4f6fb;
          border: 1.5px solid #e2e6f3;
          border-radius: 12px;
          padding: 16px 18px;
        }
        .inv-bank-title {
          font-size: 9.5px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #1e2752;
          margin-bottom: 12px;
        }
        .inv-bank-row {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 7px;
          font-size: 12px;
        }
        .inv-bank-row:last-child { margin-bottom: 0; }
        .inv-bank-key { color: #8a9ab8; font-weight: 600; }
        .inv-bank-val { color: #0f1535; font-weight: 700; text-align: right; }

        /* Totals */
        .inv-totals {
          min-width: 250px;
          background: #f4f6fb;
          border: 1.5px solid #e2e6f3;
          border-radius: 12px;
          overflow: hidden;
        }
        .inv-total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 18px;
          border-bottom: 1.5px solid #edf0f8;
          font-size: 13px;
          color: #3a4a6a;
          gap: 32px;
        }
        .inv-total-row:last-child { border-bottom: none; }
        .inv-total-row.grand {
          background: #1e2752;
          padding: 16px 18px;
        }
        .inv-grand-label {
          font-family: 'Playfair Display', serif;
          font-size: 16px;
          color: #ffffff;
        }
        .inv-grand-val {
          font-family: 'Playfair Display', serif;
          font-size: 22px;
          color: #f0c950;
          font-weight: 700;
        }
        .inv-total-val { font-weight: 700; color: #0f1535; }

        /* PAGE FOOTER */
        .inv-page-footer {
          background: #f7f8fc;
          border-top: 1.5px solid #e8ecf5;
          padding: 14px 36px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 1;
          position: relative;
        }
        .inv-footer-meta { display: flex; gap: 24px; }
        .inv-footer-meta span {
          font-size: 10.5px;
          color: #8a9ab8;
          font-weight: 600;
        }
        .inv-footer-right { text-align: right; }
        .inv-footer-right p {
          font-size: 10px;
          color: #b0bcda;
          font-style: italic;
          line-height: 1.5;
        }
        .inv-page-num {
          font-size: 10.5px;
          font-weight: 700;
          color: #8a9ab8;
        }

        /* Paid Stamp */
        .inv-status-stamp {
          position: absolute;
          top: 140px;
          right: 40px;
          width: 100px;
          height: 100px;
          border: 4px double #16a34a;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #16a34a;
          font-weight: 900;
          font-size: 24px;
          text-transform: uppercase;
          transform: rotate(15deg);
          opacity: 0.2;
          pointer-events: none;
          z-index: 10;
        }

        /* RESPONSIVE */
        @media (max-width: 640px) {
          .inv-page-bg { padding: 10px 6px; }
          .inv-header { padding: 16px 14px; flex-direction: column-reverse; gap: 12px; align-items: center; text-align: center; }
          .inv-header::before { width: 100px; height: 100px; }
          .inv-title { font-size: 22px; }
          .inv-logo { height: 32px; }
          
          .inv-meta { 
            grid-template-columns: 1fr 1fr; 
            background: #fff;
            border-bottom: 1px solid #e8ecf5;
          }
          .inv-meta-item { 
            padding: 10px 14px; 
            border-right: 1px solid #e8ecf5; 
            border-bottom: 1px solid #e8ecf5;
          }
          .inv-meta-item:nth-child(2n) { border-right: none; }
          .inv-meta-item:last-child { border-bottom: none; grid-column: span 2; border-right: none; }
          
          .inv-body { padding: 16px 12px; gap: 14px; }
          .inv-billed { grid-template-columns: 1fr; gap: 8px; }
          .inv-billed-box { padding: 12px 14px; }
          .inv-billed-title { margin-bottom: 4px; }
          
          .inv-table-wrap { border: none; border-radius: 0; }
          .inv-table thead { display: none; }
          .inv-table tbody tr { display: block; border: 1px solid #e2e6f3; border-radius: 10px; margin-bottom: 8px; padding: 10px; }
          .inv-table tbody td { display: block; width: 100% !important; padding: 2px 0 !important; text-align: left !important; border: none; }
          .inv-item-desc { max-width: none; font-size: 10.5px; }
          .inv-item-name { font-size: 12.5px; }
          
          /* Show labels in "table" for mobile */
          .inv-table td::before {
            content: attr(data-label);
            display: inline-block;
            width: 80px;
            font-size: 8px;
            font-weight: 800;
            text-transform: uppercase;
            color: #8a9ab8;
          }
          .inv-table td[data-label="Item"]::before { display: none; }

          .inv-footer-row { flex-direction: column; gap: 12px; }
          .inv-totals { min-width: unset; width: 100%; border-radius: 10px; }
          .inv-total-row { padding: 8px 14px; font-size: 12px; }
          .inv-total-row.grand { padding: 12px 14px; }
          .inv-grand-label { font-size: 14px; }
          .inv-grand-val { font-size: 18px; }
          
          .inv-words { padding: 10px 14px; }
          .inv-bank { padding: 12px 14px; }
          
          .inv-page-footer { padding: 12px 14px; font-size: 9px; }
          .inv-footer-meta { flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 10px; }
          .inv-footer-meta span { font-size: 9px; }
          .inv-watermark { font-size: 32px; letter-spacing: 4px; }
        }
      `}</style>

      <div className="inv-page-bg">

        {/* Actions */}
        

        <div className="inv-wrapper">
          
          {!isPakka && (
            <div className="inv-watermark" style={{ opacity: 0.05, fontSize: 100 }}>
              KACCHA BILL
            </div>
          )}

          {invoiceData.status === 'paid' && (
            <div className="inv-status-stamp">PAID</div>
          )}

          {/* Header - navy */}
          <div className="inv-header">
            <div>
              <div className="inv-title">{isPakka ? 'Tax Invoice' : 'Bill of Supply'}</div>
              <div className="inv-title-sub">{isPakka ? 'GST Compliant' : 'Internal Document'}</div>
            </div>
            <img src="/Logo1.png" alt="Utopia Lawn Management" className="inv-logo" />
          </div>

          {/* Meta - light grey */}
          <div className="inv-meta">
            <div className="inv-meta-item">
              <div className="inv-meta-label">Invoice Ref #</div>
              <div className="inv-meta-value">{invoiceData.referenceGroupId || invoiceData.invoiceId}</div>
            </div>
            <div className="inv-meta-item">
              <div className="inv-meta-label">Invoice Date</div>
              <div className="inv-meta-value">
                {dateStr}
              </div>
            </div>
            <div className="inv-meta-item">
              <div className="inv-meta-label">Payment Terms</div>
              <div className="inv-meta-value">Due on Receipt</div>
            </div>
          </div>

          {/* Body - white */}
          <div className="inv-body">

            <div className="inv-billed">
              <div className="inv-billed-box">
                <div className="inv-billed-title">Billed By</div>
                <div className="inv-billed-company">{invoiceBranding.businessName}</div>
                <p>{invoiceBranding.businessAddress}</p>
                {isPakka && <p className="inv-billed-meta">GSTIN: <span>{invoiceBranding.gstin}</span></p>}
              </div>
              <div className="inv-billed-box">
                <div className="inv-billed-title">Billed To</div>
                <div className="inv-billed-company">{invoiceData.client || 'Valued Customer'}</div>
                <p>{invoiceData.custPhone || 'No Phone Provided'}</p>
                {isPakka && invoiceData.custGST && <p className="inv-billed-meta">GSTIN: <span>{invoiceData.custGST}</span></p>}
                {invoiceData.custAddress && <p>{invoiceData.custAddress}</p>}
              </div>
            </div>

            {/* Table */}
            <div className="inv-table-wrap">
              <table className="inv-table">
                <thead>
                  {isPakka ? (
                    <tr>
                      <th style={{ width: "35%" }}>Item</th>
                      <th>Rate</th>
                      <th>Discount</th>
                      <th>GST Rate</th>
                      <th>Amount</th>
                      <th>Total</th>
                    </tr>
                  ) : (
                    <tr>
                      <th style={{ width: "70%" }}>Item</th>
                      <th style={{ textAlign: "right" }}>Amount</th>
                    </tr>
                  )}
                </thead>
                <tbody>
                  {isPakka ? (
                    <tr>
                      <td data-label="Item">
                        <div className="inv-item-name">{invoiceData.pkg || 'Standard Event Package'}</div>
                        <div className="inv-item-sku">REF: {invoiceData.invoiceId}</div>
                        <div className="inv-item-desc">
                          {invoiceData.lawns && invoiceData.lawns.length > 0 
                            ? `Venue: ${invoiceData.lawns.join(', ')}` 
                            : 'Standard Event Service'}
                        </div>
                      </td>
                      <td data-label="Rate">₹{base.toLocaleString("en-IN")}.00</td>
                      <td data-label="Discount" style={{ color: discount > 0 ? '#dc2626' : 'inherit' }}>
                        {discount > 0 ? `- ₹${discount.toLocaleString("en-IN")}.00` : '₹0.00'}
                      </td>
                      <td data-label="GST Rate">{gstRate}%</td>
                      <td data-label="Amount">₹{(base - discount).toLocaleString("en-IN")}.00</td>
                      <td data-label="Total" style={{ fontWeight: 700, color: "#0f1535" }}>
                        ₹{total.toLocaleString("en-IN")}.00
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td data-label="Item">
                        <div className="inv-item-name">{invoiceData.pkg || 'Internal Service Package'}</div>
                        <div className="inv-item-sku">REF: {invoiceData.invoiceId}</div>
                        <div className="inv-item-desc">Non-GST Internal Record</div>
                      </td>
                      <td data-label="Amount" style={{ fontWeight: 700, color: "#0f1535", textAlign: "right" }}>
                        ₹{total.toLocaleString("en-IN")}.00
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer Row */}
            <div className="inv-footer-row">
              <div className="inv-left">
                <div className="inv-words">
                  <div className="inv-words-label">Total (in words)</div>
                  <div className="inv-words-text">{totalWords}</div>
                </div>
                <div className="inv-bank">
                  <div className="inv-bank-title">Bank Details</div>
                  {[
                    ["Account Name",   invoiceBranding.bankAccountName],
                    ["Account Number", invoiceBranding.bankAccountNumber],
                    ["IFSC",           invoiceBranding.bankIfsc],
                    ["Bank",           invoiceBranding.bankName],
                  ].map(([key, val]) => (
                    <div className="inv-bank-row" key={key}>
                      <span className="inv-bank-key">{key}</span>
                      <span className="inv-bank-val">{val}</span>
                    </div>
                  ))}
                </div>

                {/* Payment Installments History */}
                {invoiceData.payments && invoiceData.payments.length > 0 && (
                  <div className="inv-bank" style={{ marginTop: 12 }}>
                    <div className="inv-bank-title">Payment History (Installments)</div>
                    <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '1.5px solid #e2e8f0' }}>
                          <th style={{ textAlign: 'left', padding: '4px 0', color: '#8a9ab8' }}>Date</th>
                          <th style={{ textAlign: 'left', padding: '4px 0', color: '#8a9ab8' }}>Mode</th>
                          <th style={{ textAlign: 'right', padding: '4px 0', color: '#8a9ab8' }}>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoiceData.payments.map((p, i) => (
                          <tr key={i} style={{ borderBottom: i === invoiceData.payments.length - 1 ? 'none' : '1px solid #edf0f8' }}>
                            <td style={{ padding: '6px 0', color: '#0f1535', fontWeight: 600 }}>
                              {new Date(p.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </td>
                            <td style={{ padding: '6px 0', color: '#3a4a6a' }}>{p.method}</td>
                            <td style={{ padding: '6px 0', color: '#16a34a', fontWeight: 700, textAlign: 'right' }}>
                              ₹{parseFloat(p.amount || 0).toLocaleString('en-IN')}.00
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr style={{ borderTop: '1.5px solid #e2e8f0' }}>
                          <td colSpan={2} style={{ padding: '8px 0', fontWeight: 800, color: '#0f1535' }}>Total Paid</td>
                          <td style={{ padding: '8px 0', fontWeight: 800, color: '#15803d', textAlign: 'right' }}>
                            ₹{parseFloat(invoiceData.totalPaid || 0).toLocaleString('en-IN')}.00
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>

              <div className="inv-totals">
                {isPakka ? (
                  <>
                    <div className="inv-total-row">
                      <span>Billed Amount</span>
                      <span className="inv-total-val">₹{base.toLocaleString("en-IN")}.00</span>
                    </div>
                    {discount > 0 && (
                      <div className="inv-total-row">
                        <span style={{ color: '#dc2626', fontWeight: 600 }}>Discount</span>
                        <span className="inv-total-val" style={{ color: '#dc2626' }}>- ₹{discount.toLocaleString("en-IN")}.00</span>
                      </div>
                    )}
                    <div className="inv-total-row" style={{ background: '#f8fafc', borderTop: '1px dashed #cbd5e1' }}>
                      <span style={{ fontWeight: 800, color: '#0d2461' }}>Taxable Amount</span>
                      <span className="inv-total-val" style={{ fontWeight: 800, color: '#0d2461' }}>₹{(base - discount).toLocaleString("en-IN")}.00</span>
                    </div>
                    <div className="inv-total-row">
                      <span>GST ({gstRate}%)</span>
                      <span className="inv-total-val">₹{gst.toLocaleString("en-IN")}.00</span>
                    </div>
                  </>
                ) : (
                  <div className="inv-total-row">
                    <span>Subtotal</span>
                    <span className="inv-total-val">₹{total.toLocaleString("en-IN")}.00</span>
                  </div>
                )}
                <div className="inv-total-row grand">
                  <span className="inv-grand-label">{isPakka ? 'Total (INR)' : 'Net Payable'}</span>
                  <span className="inv-grand-val">₹{total.toLocaleString("en-IN")}.00</span>
                </div>
              </div>
            </div>


          </div>

          {/* Page Footer */}
          <div className="inv-page-footer">
            <div className="inv-footer-meta">
              <span>Invoice Ref: {invoiceData.referenceGroupId || invoiceData.invoiceId}</span>
              <span>Date: {shortDateStr}</span>
              <span>Billed To: {invoiceData.client}</span>
            </div>
            <div className="inv-footer-right">
              <div className="inv-page-num">Page 1 of 1</div>
              <p>This is an electronically generated document, no signature is required.</p>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
