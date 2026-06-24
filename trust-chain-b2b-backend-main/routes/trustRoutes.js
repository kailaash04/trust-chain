import express from "express";
import TrustScore from "../models/TrustScore.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminProtect } from "../middleware/adminAuthMiddleware.js";
import { calculateOverallScore } from "../services/trustScoreService.js";

const router = express.Router();

/* ===============================
   USER VIEW
================================ */

router.get("/:userId", protect, async (req, res) => {
  try {
    const trust = await TrustScore.findOne({
      userId: req.params.userId,
    });

    if (!trust) {
      return res.json({
        buyerTrustScore: 80,
        vendorTrustScore: 80,
        overallTrustScore: 80,
        history: [],
      });
    }

    const overall = calculateOverallScore(trust);

    res.json({
      userId: trust.userId,
      buyerTrustScore: trust.buyerScore,
      vendorTrustScore: trust.vendorScore,
      overallTrustScore: overall,
      buyerEvents: trust.buyerEvents,
      vendorEvents: trust.vendorEvents,
      history: trust.history,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ===============================
   ADMIN VIEW
================================ */

router.get("/admin/:userId", adminProtect, async (req, res) => {
  const trust = await TrustScore.findOne({
    userId: req.params.userId,
  });

  if (!trust) return res.json(null);

  const overall = calculateOverallScore(trust);

  res.json({
    buyerTrustScore: trust.buyerScore,
    vendorTrustScore: trust.vendorScore,
    overallTrustScore: overall,
    buyerEvents: trust.buyerEvents,
    vendorEvents: trust.vendorEvents,
    history: trust.history,
    updatedAt: trust.updatedAt,
  });
});

/* ===============================
   LIST ALL (ADMIN)
================================ */

router.get("/", adminProtect, async (req, res) => {
  const list = await TrustScore.find();

  const formatted = list.map(t => ({
    userId: t.userId,
    buyerTrustScore: t.buyerScore,
    vendorTrustScore: t.vendorScore,
    overallTrustScore: calculateOverallScore(t),
    updatedAt: t.updatedAt,
  }));

  res.json(formatted);
});

export default router;
