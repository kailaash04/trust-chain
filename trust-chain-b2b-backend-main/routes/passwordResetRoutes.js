import express from "express";
import { sendResetOtp, verifyOtp, resetPasswordWithOtp } from "../controllers/passwordResetController.js";

const router = express.Router();

// Route to send OTP to registered email
router.post("/send-otp", sendResetOtp);

// Route to verify OTP only
router.post("/verify-otp", verifyOtp);

// Route to reset password after OTP verification
router.post("/reset-password", resetPasswordWithOtp);

export default router;