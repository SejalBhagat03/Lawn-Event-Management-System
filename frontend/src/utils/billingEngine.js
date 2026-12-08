/**
 * billingEngine.js - Single source of truth for all GST billing math.
 * Copy this file to:
 *   Backend  → utils/billingEngine.js
 *   Frontend → src/utils/billingEngine.js
 *
 * NO dependencies. Pure function. Safe to import anywhere.
 */

const GST_RATE = 0.18; // Change ONLY here if rate ever changes

/**
 * computeBilling(packagePrice)
 *
 * For any input P:
 *   Customer Side  → P + 18%  (what you collect)
 *   Compliance Side → P as tax-inclusive (what govt sees)
 *
 * @param {number|string} packagePrice
 * @returns {object} All billing fields, ready for DB + UI
 */
function computeBilling(packagePrice) {
  const P = parseFloat(packagePrice) || 0;

  // ── Customer Side (What the customer pays) ──────────────────────────────
  const subtotal       = P;
  const customerGST    = P * GST_RATE;
  const totalToCollect = P * (1 + GST_RATE);          // P × 1.18

  // ── Compliance Side (What you report to government) ─────────────────────
  const reportedTotal         = P;
  const reportedTaxableValue  = P / (1 + GST_RATE);   // P ÷ 1.18  (~84.7%)
  const reportedGST           = P - reportedTaxableValue; // (~15.3%)

  // ── 4 DB storage fields (mandatory) ─────────────────────────────────────
  const actual_collection_total  = +(totalToCollect.toFixed(2));        // 118%
  const reported_package_value   = +(P.toFixed(2));                     // 100%
  const compliance_taxable_base  = +(reportedTaxableValue.toFixed(2));  // ~84.7%
  const compliance_gst_component = +(reportedGST.toFixed(2));           // ~15.3%

  // ── Integrity check: base + gst must always equal P ─────────────────────
  const integrityValid =
    Math.abs(compliance_taxable_base + compliance_gst_component - P) < 0.01;

  return {
    // Customer receipt fields
    subtotal:            +(subtotal.toFixed(2)),
    customerGST:         +(customerGST.toFixed(2)),
    totalToCollect:      +(totalToCollect.toFixed(2)),

    // Compliance / govt fields
    reportedTotal:       +(reportedTotal.toFixed(2)),
    reportedTaxableValue:+(reportedTaxableValue.toFixed(2)),
    reportedGST:         +(reportedGST.toFixed(2)),

    // The 4 DB columns
    actual_collection_total,
    reported_package_value,
    compliance_taxable_base,
    compliance_gst_component,

    // Meta
    integrityValid,
    packagePrice: +(P.toFixed(2)),
    gstRate: GST_RATE,
  };
}

// ── Report shape helpers (use stored DB values - never recompute at report time)

/**
 * customerReceiptData(invoice)
 * Formats an invoice document for a customer-facing PDF/receipt.
 */
function customerReceiptData(invoice) {
  return {
    invoiceId:    invoice.invoiceId,
    clientName:   invoice.custName || invoice.client,
    date:         invoice.issued,
    dueDate:      invoice.due,
    subtotal:     invoice.reported_package_value,   // 100% face value
    gstAmount:    invoice.compliance_gst_component, // ~15.3% of face
    totalPaid:    invoice.actual_collection_total,  // 118% - what customer paid
    gstRate:      GST_RATE,
  };
}

/**
 * taxLedgerData(invoice)
 * Formats an invoice document for government / GSTR compliance reports.
 * taxableValue + gstAmount ALWAYS equals reported_package_value.
 */
function taxLedgerData(invoice) {
  return {
    invoiceId:      invoice.invoiceId,
    date:           invoice.issued,
    taxableValue:   invoice.compliance_taxable_base,  // P ÷ 1.18
    gstAmount:      invoice.compliance_gst_component, // P − (P÷1.18)
    totalInclusive: invoice.reported_package_value,   // = taxableValue + gstAmount
    gstRate:        GST_RATE,
  };
}

// Export for both Node.js (require) and ES Module (import)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { computeBilling, customerReceiptData, taxLedgerData };
}
