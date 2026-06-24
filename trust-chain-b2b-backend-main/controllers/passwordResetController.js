import User from "../models/User.js";
import sendEmail from "../utils/sendEmail.js";
import bcrypt from "bcryptjs";

// In-memory store for OTPs (for production, use Redis or DB)
const otpStore = {};


export const sendResetOtp = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ msg: "Email is required" });
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ msg: "User not found" });

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore[email] = { otp, expires: Date.now() + 10 * 60 * 1000 };

  const html = `
    <div style="background:#f6fff8;padding:40px 0;min-height:100vh;font-family:'Segoe UI',Arial,sans-serif;">
      <div style="max-width:420px;margin:40px auto;background:#fff;border-radius:16px;box-shadow:0 4px 24px rgba(0,128,64,0.08);padding:32px 28px 24px 28px;">
        <div style="text-align:center;margin-bottom:24px;">
          <div style="font-size:2.2rem;font-weight:700;color:#219150;letter-spacing:-1px;">TrustChain</div>
          <div style="font-size:1.1rem;color:#219150;margin-top:4px;">Password Reset OTP</div>
        </div>
        <div style="font-size:1.1rem;color:#222;margin-bottom:18px;">Hi <b>${user.name}</b>,</div>
        <div style="font-size:1.05rem;color:#444;margin-bottom:18px;">You requested to reset your password. Please use the OTP below to proceed:</div>
        <div style="text-align:center;margin:28px 0;">
          <span style="display:inline-block;background:#e6f9ed;color:#219150;font-size:2.1rem;font-weight:700;letter-spacing:8px;padding:16px 32px;border-radius:12px;box-shadow:0 2px 8px rgba(33,145,80,0.08);">${otp}</span>
        </div>
        <div style="font-size:1rem;color:#555;margin-bottom:18px;">This OTP is valid for <b>10 minutes</b>. If you did not request this, you can safely ignore this email.</div>
        <div style="margin-top:32px;text-align:center;color:#aaa;font-size:0.95rem;">&mdash; The TrustChain Team</div>
      </div>
    </div>
  `;
  await sendEmail({ to: email, subject: "Password Reset OTP", html });
  res.json({ msg: "OTP sent to registered email" });
};

export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ msg: "Email and OTP required" });
  const record = otpStore[email];
  if (!record || record.otp !== otp || record.expires < Date.now()) {
    return res.status(400).json({ msg: "Invalid or expired OTP" });
  }
  res.json({ msg: "OTP verified. You can now reset your password." });
};

export const resetPasswordWithOtp = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) return res.status(400).json({ msg: "All fields required" });
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ msg: "User not found" });
  const record = otpStore[email];
  if (!record || record.otp !== otp || record.expires < Date.now()) {
    return res.status(400).json({ msg: "Invalid or expired OTP" });
  }
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
  delete otpStore[email];
  res.json({ msg: "Password updated successfully" });
};
