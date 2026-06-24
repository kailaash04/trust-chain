import User from "../models/User.js";
import KYC from "../models/KYC.js";
import UserEvent from "../models/UserEvent.js";
import { requireProfileComplete } from "../utils/validators.js";
import { logUserEvent } from "../utils/logUserEvent.js";
import bcrypt from "bcryptjs"
// -------------------------------------
// GET USER PROFILE
// -------------------------------------
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-passwordHash")
      .lean();

    // 🛡 Ensure profile object always exists
    if (!user.profile) {
      user.profile = {};
    }

    const kyc = await KYC.findOne({ userId: user._id }).lean();

    const events = await UserEvent.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({ user, kyc, events });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ error: err.message });
  }
};


// -------------------------------------
// UPDATE USER PROFILE
// -------------------------------------
// -------------------------------------
// UPDATE USER PROFILE (ONLY NAME & PHONE)
// -------------------------------------
export const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,

      // business + bank details (inside profile)
      profile,
    } = req.body;

    const user = await User.findById(req.user._id);

    /* ---------- BASIC INFO ---------- */

    if (typeof name === "string") {
      user.name = name.trim();
    }

    if (typeof phone === "string") {
      user.phone = phone.trim();
    }

    /* ---------- PROFILE (BUSINESS + BANK) ---------- */

    if (profile && typeof profile === "object") {
      user.profile = {
        ...user.profile?.toObject(),
        ...profile,
      };
    }

    await user.save();

    // 🔔 Log event
    await logUserEvent({
      userId: user._id,
      title: "Profile Updated",
      description: "User updated personal, business or bank details",
      mode: user.activeRole,
      type: "profile",
    });

    res.json({
      message: "Profile updated successfully",
      user,
    });
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ error: err.message });
  }
};


// -------------------------------------
// SWITCH USER ROLE
// -------------------------------------
export const switchUserRole = async (req, res) => {
  try {
    const user = req.user;

    const previousRole = user.activeRole;
    user.activeRole = previousRole === "buyer" ? "vendor" : "buyer";
    await user.save();

    await logUserEvent({
      userId: user._id,
      title: "Mode Switched",
      description: `User switched from ${previousRole} to ${user.activeRole} mode`,
      mode: user.activeRole,
      type: "role",
    });

    res.status(200).json({
      message: "Role switched successfully",
      activeRole: user.activeRole,
    });
  } catch (error) {
    console.error("Switch role error:", error);
    res.status(500).json({ message: "Failed to switch role" });
  }
};

export const verifyProfilePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("+passwordHash")

    const isMatch = await bcrypt.compare(
      req.body.password,
      user.passwordHash
    )

    if (!isMatch) {
  return res.status(400).json({ message: "Invalid password" })
}

    res.json({ success: true })

  } catch (err) {
    console.error("Password verify error:", err)
    res.status(500).json({ error: "Server error" })
  }
}