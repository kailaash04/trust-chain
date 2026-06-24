import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createEscrowHold,
  getMyEscrow,
} from "../controllers/escrowController.js";

const router = express.Router();

router.post("/hold", protect, createEscrowHold);
router.get("/my", protect, getMyEscrow);

export default router;