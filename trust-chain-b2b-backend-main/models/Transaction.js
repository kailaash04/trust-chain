import mongoose from "mongoose"

const transactionSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },

    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    /* ---------------- TRANSACTION STATE ---------------- */
    status: {
      type: String,
      enum: [
        "CREATED",
        "ACCEPTED",
        "PAID",
        "SHIPPED",
        "DELIVERED",
        "RELEASED",
        "DISPUTED",
        "REFUNDED",
      ],
      default: "CREATED",
      index: true,
    },

    /* ---------------- ESCROW ---------------- */
    escrow: {
      provider: {
        type: String,
        enum: ["razorpay", "stripe"],
        default: "razorpay",
      },

      status: {
        type: String,
        enum: ["INITIATED", "LOCKED", "VERIFIED", "RELEASED"],
        default: "INITIATED",
        index: true,
      },

      amountHeld: {
        type: Number,
        default: 0,
      },

      lockedAt: Date,
      verifiedAt: Date,
      releasedAt: Date,
    },

    /* ---------------- DELIVERY ---------------- */
    shippedAt: {
      type: Date,
      default: null,
    },

    expectedDeliveryAt: {
      type: Date,
      default: null, // ✅ vendor sets while shipping
    },

    deliveredAt: {
      type: Date,
      default: null,
    },

    deliveryOtp: {
      hash: {
        type: String,
        default: null,
      },
      expiresAt: {
        type: Date,
        default: null,
      },
    },

    shippingProof: {
      cid: {
        type: String,
        default: null,
      },
      hash: {
        type: String,
        default: null,
      },
      uploadedAt: {
        type: Date,
        default: null,
      },
    },

    deliveryProofHash: {
      type: String,
      default: null,
    },

    deliveryProofTxHash: {
      type: String,
      default: null,
    },

    /* ---------------- DISPUTE (BUYER) ---------------- */
    dispute: {
      raisedAt: {
        type: Date,
        default: null,
      },

      type: {
        type: String,
        enum: [
          "NOT_RECEIVED",
          "PARTIAL_DELIVERY",
          "DAMAGED",
          "WRONG_ITEM",
          "OTHER",
        ],
        default: null,
      },

      message: {
        type: String,
        default: null,
      },

      status: {
        type: String,
        enum: ["OPEN", "RESOLVED"],
        default: "OPEN",
      },
    },
  },
  { timestamps: true }
)

export default mongoose.model("Transaction", transactionSchema)
