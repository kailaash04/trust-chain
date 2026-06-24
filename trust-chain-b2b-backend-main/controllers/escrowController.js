import Transaction from "../models/Transaction.js";
import { createHold } from "../services/escrowService.js";
import { logUserEvent } from "../utils/logUserEvent.js"
/**
 * CREATE ESCROW HOLD (DUMMY)
 */
export const createEscrowHold = async (req, res) => {
  const { transactionId } = req.body;
  if (!transactionId) {
    return res.status(400).json({ msg: "transactionId required" });
  }

  const tx = await Transaction.findById(transactionId);
  if (!tx) return res.status(404).json({ msg: "Transaction not found" });

  if (tx.buyerId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ msg: "Unauthorized" });
  }

  if (tx.status !== "PAID") {
    return res.status(400).json({
      msg: "Payment must be completed before escrow",
    });
  }

  if (tx.escrow.status === "LOCKED") {
    return res.json({ escrow: tx.escrow });
  }

  const hold = await createHold({
    transactionId: tx._id,
    amount: tx.amount,
  });

  tx.escrow = {
    provider: hold.provider,
    amountHeld: hold.amountHeld,
    status: "LOCKED",
    lockedAt: new Date(),
  };

  await tx.save();

  await logUserEvent({
  userId: tx.buyerId,
  title: "Escrow Locked",
  description: `Funds locked in escrow for order ${tx.orderId}`,
  mode: "buyer",
  type: "escrow",
});

  res.status(201).json({
    msg: "Escrow locked (dummy)",
    escrow: tx.escrow,
  });
};

/**
 * GET ESCROW TRANSACTIONS
 */
export const getMyEscrow = async (req, res) => {
  const filter =
    req.user.activeRole === "buyer"
      ? { buyerId: req.user._id }
      : { vendorId: req.user._id }

  const transactions = await Transaction.find(filter)
    .populate("productId", "name")
    .populate("buyerId", "name")
    .populate("vendorId", "name")
    .sort({ createdAt: -1 })

  let totalReleased = 0
  let totalLocked = 0

  const mapped = transactions.map((tx) => {
    if (tx.escrow?.status === "RELEASED") {
      totalReleased += tx.escrow.amountHeld || tx.amount
    }

    if (
      tx.escrow?.status === "LOCKED" ||
      tx.escrow?.status === "VERIFIED"
    ) {
      totalLocked += tx.escrow.amountHeld || tx.amount
    }

    return {
      _id: tx._id,
      orderId: tx.orderId,

      product: tx.productId?.name,
      buyer: tx.buyerId?.name,
      vendor: tx.vendorId?.name,

      amount: tx.amount,

      escrow: {
        status: tx.escrow?.status || "INITIATED",
        amountHeld: tx.escrow?.amountHeld || tx.amount,
        releasedAt: tx.escrow?.releasedAt || null,
      },

      status: tx.status,
      createdAt: tx.createdAt,
    }
  })

  res.json({
    summary: {
      totalReleased,
      totalLocked,
    },
    transactions: mapped,
  })
}
