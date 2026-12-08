/**
 * billingEngine.js - Production-Ready Logic for Utopia Billing System.
 * 
 * CORE FORMULA:
 * 1. Pakka (GST) Bill = G + (G * GST_RATE)
 * 2. Kaccha (Non-GST) Bill = (Total - G) - Discount
 * 3. Total Collection = Pakka + Kaccha
 * 
 * Standard Rule: Discount applies ONLY to the Kaccha (Non-GST) portion.
 */

const DEFAULT_GST_RATE = 0.18;

/**
 * calculateSplitInvoices(packageAmount, gstBaseAmount, discount, manualGstRate, totalPaid)
 * 
 * @param {number} packageAmount - The original package/booking total amount (Package Amount)
 * @param {number} gstBaseAmount - (Ignored in new logic, but kept for signature compatibility)
 * @param {number} discount - The discount to apply
 * @param {number} manualGstRate - Optional manual GST rate (e.g. 0.05 for 5%)
 * @param {number} totalPaid - Total advances/payments made so far
 */
const calculateSplitInvoices = (packageAmount, gstBaseAmount = null, discount = 0, manualGstRate = null, totalPaid = 0) => {
  // 1. Data Sanitization
  const total = Math.max(0, parseFloat(packageAmount) || 0);
  const disc = Math.max(0, parseFloat(discount) || 0);
  const gstRate = manualGstRate !== null ? parseFloat(manualGstRate) : DEFAULT_GST_RATE;
  const paid = Math.max(0, parseFloat(totalPaid) || 0);

  // 2. Core Logic based on NEW User Rules:
  // G = Original amount to be reported for GST (e.g. 25,000)
  const G = (gstBaseAmount !== null && gstBaseAmount !== undefined && gstBaseAmount !== "") 
    ? (parseFloat(gstBaseAmount) || 0) 
    : total;

  // Rule 1: Discount applies ONLY to Pakka (GST Base)
  const discountedG = Math.max(0, G - disc);

  // Rule 2: Pakka (GST) Bill = DiscountedG + (DiscountedG * GST_RATE)
  const gstAmount = discountedG * gstRate;
  const pakkaTotal = Math.round(discountedG + gstAmount);

  // Rule 3: Kaccha (Non-GST) Bill = Total - G
  // This is the absolute remainder of the booking.
  const kacchaTotal = Math.round(total - G);

  // Rule 4: Total Collection = Pakka + Kaccha
  const finalPayable = pakkaTotal + kacchaTotal;

  // Balance Due for the customer
  const balanceDue = Math.round(Math.max(0, finalPayable - paid));

  return {
    summary: {
      packageAmount: total,
      discountApplied: disc,
      gstRate: gstRate,
      gstTotal: gstAmount,
      pakkaTotal: pakkaTotal,
      kacchaTotal: kacchaTotal,
      totalPaid: paid,
      balanceDue: balanceDue,
      finalPayableAmount: finalPayable,
      baseAfterDiscount: discountedG
    },
    pakka: {
      invoiceType: 'pakka',
      baseAmount: G, // Original base
      discountedBase: discountedG, // Base after discount
      discount: disc, 
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      gstTotal: Number(gstAmount.toFixed(2)),
      gstRate: gstRate * 100,
      finalAmount: pakkaTotal,
    },
    kaccha: {
      invoiceType: 'kaccha',
      baseAmount: kacchaTotal,
      discount: 0, // No discount on Kaccha per new rule
      cgst: 0,
      sgst: 0,
      gstTotal: 0,
      gstRate: 0,
      finalAmount: kacchaTotal,
    }
  };
};

module.exports = { calculateSplitInvoices };

