import express from "express"
import { protect } from "../middleware/authMiddleware.js"

import {
  createOrderRequest,
  getBuyerOrders,
  cancelOrderRequest,
  getVendorOrders,
  acceptOrderRequest,
  getVendorOrderStatusCount,
  getOrderById,
} from "../controllers/orderRequestController.js"

const router = express.Router()

/* ================= BUYER ================= */

router.post("/", protect, createOrderRequest)
router.get("/buyer", protect, getBuyerOrders)
router.delete("/:orderId", protect, cancelOrderRequest)

/* ================= VENDOR ================= */

// Vendor
router.get("/vendor/status-count", protect, getVendorOrderStatusCount)
router.get("/vendor", protect, getVendorOrders)

// Order by ID (keep LAST)
router.get("/:orderId", protect, getOrderById)

// Actions
router.post("/:orderId/accept", protect, acceptOrderRequest)

export default router
