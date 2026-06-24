import mongoose from "mongoose";

const trustHistorySchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["BUYER", "VENDOR"],
    required: true,
  },

  event: String,

  delta: Number,

  reason: String,

  referenceId: {
    type: String,
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

trustHistorySchema.index(
  { event: 1, referenceId: 1 },
  { unique: true }
);

const trustScoreSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      required: true,
    },

   buyerScore: {
  type: Number,
  default: 50,
  min: 0,
  max: 100,
},

vendorScore: {
  type: Number,
  default: 50,
  min: 0,
  max: 100,
},

    buyerEvents: {
      type: Number,
      default: 0,
    },

    vendorEvents: {
      type: Number,
      default: 0,
    },

    history: [trustHistorySchema],
  },
  { timestamps: true }
);

export default mongoose.model("TrustScore", trustScoreSchema);
