import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getUserAnalytics } from "../controllers/analyticsController.js";
import { getBuyerAnalytics,getVendorAnalytics } from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/me", protect, getUserAnalytics);
router.get("/buyer", protect, getBuyerAnalytics)
router.get("/vendor", protect, getVendorAnalytics)

export default router;
