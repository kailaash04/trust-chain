import Transaction from "../models/Transaction.js";
import OrderRequest from "../models/OrderRequest.js";
import { applyTrustEvent } from "./trustScoreService.js";

/**
 * SYSTEM: Escrow Release Engine
 * 🔒 Not buyer-controlled
 * 🔒 Not vendor-controlled
 * 🔒 Idempotent
 * 🔒 Dummy release (no Razorpay yet)
 */
export const processEscrowRelease = async (
  transactionId,
  { auto = false, force = false } = {}
) => {
  const tx = await Transaction.findById(transactionId);
  if (!tx || !tx.escrow) return;

  // ✅ already released
  if (tx.escrow.status === "RELEASED") return;

  // ✅ normal flow → must be VERIFIED
  if (!force && tx.escrow.status !== "VERIFIED") return;

  // ---- RELEASE (DUMMY) ----
  tx.status = "RELEASED";
  tx.escrow.status = "RELEASED";
  tx.escrow.releasedAt = new Date();

  await tx.save();

  // ---- SYNC ORDER ----
  await OrderRequest.findOneAndUpdate(
    { transactionId: tx._id },
    {
      $set: {
        status: "DELIVERED",
        deliveredAt: new Date(),
      },
    }
  );

  // ---- TRUST UPDATES (SAFE, NON-BLOCKING) ----
  try {
  // Vendor side
  await applyTrustEvent({
    userId: tx.vendorId,
    eventKey: "VENDOR_SUCCESSFUL_DELIVERY",
    referenceId: tx._id.toString(),
  });

  await applyTrustEvent({
    userId: tx.vendorId,
    eventKey: "VENDOR_PAYMENT_RELEASED",
    referenceId: tx._id.toString(),
  });

  // Buyer side
  await applyTrustEvent({
    userId: tx.buyerId,
    eventKey: "BUYER_SUCCESSFUL_PAYMENT",
    referenceId: tx._id.toString(),
  });

  await applyTrustEvent({
    userId: tx.buyerId,
    eventKey: "BUYER_SUCCESSFUL_TRANSACTION",
    referenceId: tx._id.toString(),
  });

} catch (err) {
  console.error("Trust update failed:", err.message);
}

  console.log(
    `✅ Escrow released (${auto ? "AUTO" : "OTP"}) → TX ${tx._id}`
  );
};
