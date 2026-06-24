import TrustScore from "../models/TrustScore.js";
import User from "../models/User.js";
import { TRUST_EVENTS } from "../constants/trustEvents.js";

const clamp = (v, min = 0, max = 100) =>
  Math.max(min, Math.min(max, v));

const softCap = (current, delta) => {
  if (current >= 95 && delta > 0) return delta * 0.4;
  if (current >= 90 && delta > 0) return delta * 0.7;
  return delta;
};

/* ===============================
   OVERALL SCORE CALCULATION
================================ */

export const calculateOverallScore = (trust) => {
  const bCount = trust.buyerEvents || 0;
  const vCount = trust.vendorEvents || 0;

  const total = bCount + vCount;

  if (total === 0) {
    return Math.round(
      (trust.buyerScore + trust.vendorScore) / 2
    );
  }

  const weighted =
    (trust.buyerScore * bCount +
      trust.vendorScore * vCount) /
    total;

  return Math.round(weighted);
};

export const applyTrustEvent = async ({
  userId,
  eventKey,
  referenceId,
}) => {
  const event = TRUST_EVENTS[eventKey];
  if (!event) return null;

  let trust = await TrustScore.findOne({ userId });

  if (!trust) {
    trust = await TrustScore.create({ userId });
  }

  // ✅ Idempotent protection
  const exists = trust.history.find(
    h =>
      h.event === eventKey &&
      h.referenceId === referenceId
  );

  if (exists) return trust;

  const isVendor = event.role === "VENDOR";

  const currentScore = isVendor
    ? trust.vendorScore
    : trust.buyerScore;

  const delta = softCap(currentScore, event.delta);

  if (isVendor) {
    trust.vendorScore = clamp(trust.vendorScore + delta);
    trust.vendorEvents += 1;
  } else {
    trust.buyerScore = clamp(trust.buyerScore + delta);
    trust.buyerEvents += 1;
  }

  trust.history.push({
    role: event.role,
    event: eventKey,
    delta,
    reason: event.reason,
    referenceId,
  });

  await trust.save();

  // 🔄 Sync with User Model directly for real-time dashboard updates
  const overall = calculateOverallScore(trust);

  await User.findByIdAndUpdate(userId, {
    buyerTrustScore: trust.buyerScore,
    vendorTrustScore: trust.vendorScore,
    overallTrustScore: overall,
    "txCounts.buyer": trust.buyerEvents,
    "txCounts.vendor": trust.vendorEvents,
  });

  return trust;
};
