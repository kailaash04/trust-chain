import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createTransaction,
  payTransaction,
  markAsShipped,     // ✅ NEW
  confirmDelivery,
  releaseEscrow,
  raiseDispute,
  verifyDeliveryOtp,
  sendDeliveryOtp,
  getMyTransactions,
  getTransactionById,
  getTransactionSummary
  
} from "../controllers/transactionController.js";

const router = express.Router();

/**
 * Buyer creates transaction
 */
router.post("/", protect, createTransaction);

/**
 * Buyer pays & locks escrow
 */
router.post("/:transactionId/pay", protect, payTransaction);

/**
 * Vendor marks shipped
 */
router.post(
  "/:transactionId/ship",
  protect,
  markAsShipped
)
/**
 * Buyer confirms delivery
 */
router.post("/:transactionId/deliver", protect, confirmDelivery);

/**
 * Admin/system releases escrow
 */
router.post("/:transactionId/release", protect, releaseEscrow);

/**
 * Buyer raises dispute
 */
router.post("/:transactionId/dispute", protect, raiseDispute);

router.post(
  "/:transactionId/delivery-otp",
  protect,
  sendDeliveryOtp
)

router.post(
  "/:transactionId/verify-delivery-otp",
  protect,
  verifyDeliveryOtp
)

// ✅ SUMMARY FIRST (IMPORTANT)
router.get("/summary", protect, getTransactionSummary)

// Get all my transactions
router.get("/", protect, getMyTransactions)

// Get single transaction (KEEP LAST)
router.get("/:transactionId", protect, getTransactionById)

export default router;
