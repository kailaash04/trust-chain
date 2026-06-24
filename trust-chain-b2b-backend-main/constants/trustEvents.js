export const TRUST_EVENTS = {
  // ───── VENDOR EVENTS ─────
  VENDOR_SUCCESSFUL_DELIVERY: {
    role: "VENDOR",
    delta: +2,
    reason: "Order delivered successfully",
  },

  VENDOR_PAYMENT_RELEASED: {
    role: "VENDOR",
    delta: +2,
    reason: "Escrow payment released",
  },

  VENDOR_ON_TIME_DELIVERY: {
    role: "VENDOR",
    delta: +1,
    reason: "Delivered within promised time",
  },

  VENDOR_LATE_DELIVERY: {
    role: "VENDOR",
    delta: -3,
    reason: "Late delivery",
  },

  VENDOR_DISPUTE_LOST: {
    role: "VENDOR",
    delta: -10,
    reason: "Dispute lost",
  },

  VENDOR_DISPUTE_WON: {
    role: "VENDOR",
    delta: +3,
    reason: "Dispute resolved in favor",
  },

  VENDOR_FRAUD_CONFIRMED: {
    role: "VENDOR",
    delta: -25,
    reason: "Fraudulent activity detected",
  },

  // ───── BUYER EVENTS ─────
  BUYER_SUCCESSFUL_PAYMENT: {
    role: "BUYER",
    delta: +1,
    reason: "Payment completed successfully",
  },

  BUYER_SUCCESSFUL_TRANSACTION: {
    role: "BUYER",
    delta: +2,
    reason: "Transaction completed",
  },

  BUYER_TIMELY_CONFIRMATION: {
    role: "BUYER",
    delta: +1,
    reason: "Confirmed delivery without delay",
  },

  BUYER_DISPUTE_ABUSE: {
    role: "BUYER",
    delta: -8,
    reason: "Dispute abuse detected",
  },

  BUYER_PAYMENT_FAILURE: {
    role: "BUYER",
    delta: -5,
    reason: "Repeated payment failure",
  },

  BUYER_FRAUD_ATTEMPT: {
    role: "BUYER",
    delta: -30,
    reason: "Fraud attempt detected",
  },
};
