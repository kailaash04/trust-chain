import Transaction from "../models/Transaction.js";
import { processEscrowRelease } from "../services/escrowReleaseEngine.js";

/**
 * Auto-release escrow if VERIFIED but buyer inactive
 * Runs every hour
 */
export const autoReleaseEscrow = async () => {
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000); // 48h

  const eligible = await Transaction.find({
    "escrow.status": "VERIFIED",
    deliveredAt: { $lte: cutoff },
  });

  for (const tx of eligible) {
    await processEscrowRelease(tx._id, { auto: true });
  }

  if (eligible.length) {
    console.log(`⏳ Auto-released ${eligible.length} escrows`);
  }
};