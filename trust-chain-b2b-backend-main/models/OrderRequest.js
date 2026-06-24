import mongoose from "mongoose"

const orderRequestSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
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

    /* ---------------- LINK TO TRANSACTION ---------------- */
    transactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      default: null,
    },

    quantity: {
      type: Number,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "SHIPPED", "DELIVERED"],
      default: "PENDING",
      index: true, // ✅ helps vendor dashboard stats
    },

    expectedDeliveryAt: {
      type: Date,
      required: true,
    },

    /* ---------------- TIMELINE (TRUST READY) ---------------- */
    shippedAt: {
      type: Date,
      default: null,
    },

    deliveredAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

export default mongoose.model("OrderRequest", orderRequestSchema)
