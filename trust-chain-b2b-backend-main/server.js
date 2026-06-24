import "./config/env.js";
import connectDB from "./config/db.js";
import app from "./app.js";
import cron from "node-cron";
import { autoReleaseEscrow } from "./cron/escrowAutoRelease.js";

await connectDB();

/**
 * 🕒 CRON JOBS
 * Must be mounted AFTER DB connection
 */
cron.schedule("0 * * * *", async () => {
  console.log("🕒 Escrow auto-release cron triggered");
  await autoReleaseEscrow();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});