import crypto from "crypto"
import AppError from "../utils/AppError.js"
import Product from "../models/Product.js"
import Transaction from "../models/Transaction.js"
import { applyTrustEvent } from "../services/trustScoreService.js"
import { storeProofOnChain } from "../services/blockchainService.js"
import mongoose from "mongoose"
import OrderRequest from "../models/OrderRequest.js"
import sendEmail from "../utils/sendEmail.js"
import { processEscrowRelease } from "../services/escrowReleaseEngine.js"
import { logUserEvent } from "../utils/logUserEvent.js"
/**
 * BUYER creates transaction (locks stock)
 * STATUS → CREATED
 */
export const createTransaction = async (req, res) => {
  const { productId, quantity } = req.body;

  if (!productId || !quantity || quantity <= 0) {
    throw new AppError("productId and valid quantity required", 400);
  }

  const product = await Product.findById(productId);
  if (!product || !product.active) {
    throw new AppError("Product not available", 404);
  }

  if (product.stock < quantity) {
    throw new AppError("Insufficient stock", 400);
  }

  // 🔒 Lock stock
  product.stock -= quantity;
  await product.save();

  const amount = product.price * quantity;
  const orderId = `ORD-${crypto.randomUUID()}`;

  const tx = await Transaction.create({
    orderId,
    productId,
    buyerId: req.user._id,
    vendorId: product.vendorId,
    quantity,
    amount,
    status: "CREATED",
  });
  
  await logUserEvent({
  userId: req.user._id,
  title: "Order Placed",
  description: `Order ${orderId} placed successfully`,
  mode: "buyer",
  type: "order",
});

  res.status(201).json(tx);
};

/**
 * BUYER confirms delivery
 * STATUS → DELIVERED
 * ESCROW → VERIFIED
 */
/**
 * BUYER confirms delivery
 * STATUS → DELIVERED
 * ESCROW → VERIFIED
 */
/**
 * BUYER attaches delivery proof (post OTP)
 * DOES NOT change status or escrow
 */
export const confirmDelivery = async (req, res) => {
  const { transactionId } = req.params
  const { deliveryCid } = req.body

  if (!deliveryCid) {
    throw new AppError("Delivery CID required", 400)
  }

  const tx = await Transaction.findById(transactionId)
  if (!tx) throw new AppError("Transaction not found", 404)

  // 🔐 Buyer only
  if (tx.buyerId.toString() !== req.user._id.toString()) {
    throw new AppError("Unauthorized", 403)
  }

  // ✅ Must ALREADY be delivered via OTP
  if (tx.status !== "DELIVERED" || tx.escrow.status !== "VERIFIED") {
    throw new AppError(
      "Delivery must be confirmed via OTP before attaching proof",
      400
    )
  }

  const hash = crypto
    .createHash("sha256")
    .update(`${deliveryCid}:${tx._id}`)
    .digest("hex")

  const proof = await storeProofOnChain({
    cid: deliveryCid,
    fileHash: hash,
  })

  tx.deliveryProofHash = proof.proofHash
  tx.deliveryProofTxHash = proof.txHash

  await tx.save()

  res.json({
    msg: "Delivery proof attached successfully",
    proof,
  })
}


/**
 * ADMIN / SYSTEM releases escrow
 * STATUS → RELEASED
 * ESCROW → RELEASED
 */
export const releaseEscrow = async (req, res) => {
  const { transactionId } = req.params

  const tx = await Transaction.findById(transactionId)
  if (!tx) throw new AppError("Transaction not found", 404)

  if (tx.escrow.status !== "VERIFIED") {
    throw new AppError("Escrow not verified yet", 400)
  }

  tx.status = "RELEASED"
  tx.escrow.status = "RELEASED"
  tx.escrow.releasedAt = new Date()

  await tx.save()

  await logUserEvent({
  userId: tx.vendorId,
  title: "Escrow Released",
  description: `Funds released for order ${tx.orderId}`,
  mode: "vendor",
  type: "escrow",
});

  res.json({
    msg: "Escrow released successfully",
    transaction: tx,
  })
}


/**
 * BUYER raises dispute
 */
export const raiseDispute = async (req, res) => {
  const { transactionId } = req.params
  const { type, message } = req.body

  if (!type || !message) {
    throw new AppError("Dispute type and message required", 400)
  }

  const tx = await Transaction.findById(transactionId)
  if (!tx) throw new AppError("Transaction not found", 404)

  if (tx.buyerId.toString() !== req.user._id.toString()) {
    throw new AppError("Unauthorized", 403)
  }

  const existingDispute = tx.dispute

  /**
   * ❌ Block ONLY if:
   * - A non-NOT_RECEIVED dispute already exists
   */
  if (
    existingDispute?.raisedAt &&
    existingDispute.type !== "NOT_RECEIVED"
  ) {
    throw new AppError(
      "Dispute already raised for this transaction",
      400
    )
  }

  /**
   * 🟡 BEFORE DELIVERY
   */
  if (tx.status === "SHIPPED") {
    if (type !== "NOT_RECEIVED") {
      throw new AppError(
        "Only 'Not Received' dispute allowed before delivery",
        400
      )
    }
  }

  /**
   * 🟢 AFTER DELIVERY / RELEASE
   */
  if (["DELIVERED", "RELEASED"].includes(tx.status)) {
    if (type === "NOT_RECEIVED") {
      throw new AppError(
        "'Not Received' is not allowed after delivery confirmation",
        400
      )
    }
  }

  /**
   * ⏱️ RELEASED → 1 hour window
   */
  if (tx.status === "RELEASED") {
    const ONE_HOUR = 60 * 60 * 1000
    if (Date.now() - tx.escrow.releasedAt.getTime() > ONE_HOUR) {
      throw new AppError("Dispute window expired", 400)
    }
  }

  /**
   * ✅ Status handling
   */
  if (type !== "NOT_RECEIVED") {
    tx.status = "DISPUTED"
  }

  tx.dispute = {
    type,
    message,
    status: "OPEN",
    raisedAt: new Date(),
  }

  await tx.save()

  await logUserEvent({
  userId: req.user._id,
  title: "Dispute Raised",
  description: `Dispute raised for order ${tx.orderId}`,
  mode: "buyer",
  type: "dispute",
});

  res.json({
    msg: "Dispute raised successfully",
    dispute: tx.dispute,
  })
}


export const payTransaction = async (req, res) => {
  const { transactionId } = req.params;

  const transaction = await Transaction.findById(transactionId);
  if (!transaction) {
    return res.status(404).json({ message: "Transaction not found" });
  }

  if (transaction.status !== "ACCEPTED") {
    return res.status(400).json({
      message: "Transaction is not eligible for payment",
    });
  }

  // 💰 Payment success
  transaction.status = "PAID";

  // 🔒 Lock escrow + set amount
  transaction.escrow.status = "LOCKED";
  transaction.escrow.amountHeld = transaction.amount; // ✅ FIX
  transaction.escrow.lockedAt = new Date();

  await transaction.save();

  await logUserEvent({
  userId: transaction.buyerId,
  title: "Payment Completed",
  description: `Payment completed for order ${transaction.orderId}`,
  mode: "buyer",
  type: "payment",
});

  res.json(transaction);
};


/**
 * VENDOR marks order as shipped
 * STATUS → SHIPPED
 */
export const markAsShipped = async (req, res) => {
  const { transactionId } = req.params
  const { shippingCid, shippingHash, expectedDeliveryAt } = req.body

  if (!shippingCid || !shippingHash || !expectedDeliveryAt) {
    throw new AppError(
      "Shipping proof and expected delivery time required",
      400
    )
  }

  const tx = await Transaction.findById(transactionId)
  if (!tx) throw new AppError("Transaction not found", 404)

  if (tx.vendorId.toString() !== req.user._id.toString()) {
    throw new AppError("Unauthorized", 403)
  }

  if (tx.status !== "PAID" || tx.escrow.status !== "LOCKED") {
    throw new AppError("Transaction not eligible for shipping", 400)
  }

  const expectedDate = new Date(expectedDeliveryAt)
  if (isNaN(expectedDate.getTime())) {
    throw new AppError("Invalid expected delivery date", 400)
  }

  // ✅ Transaction update
  tx.status = "SHIPPED"
  tx.shippedAt = new Date()
  tx.expectedDeliveryAt = expectedDate
  tx.shippingProof = {
    cid: shippingCid,
    hash: shippingHash,
    uploadedAt: new Date(),
  }

  await tx.save()

  await logUserEvent({
  userId: tx.vendorId,
  title: "Order Shipped",
  description: `Order ${tx.orderId} has been shipped`,
  mode: "vendor",
  type: "order",
});

  // ✅ KEEP ORDERREQUEST IN SYNC
  await OrderRequest.findOneAndUpdate(
    { transactionId: tx._id },
    {
      $set: {
        status: "SHIPPED",
        shippedAt: new Date(),
        expectedDeliveryAt: expectedDate, 
        
      },
    }
  )

  res.json({
    message: "Order marked as shipped",
    shippingProof: {
      cid: shippingCid,
      ipfsURL: `https://ipfs.io/ipfs/${shippingCid}`,
      hash: shippingHash,
    },
  })
}


export const sendDeliveryOtp = async (req, res) => {
  const { transactionId } = req.params

  const transaction = await Transaction.findById(transactionId).populate(
    "buyerId",
    "email name"
  )

  if (!transaction)
    return res.status(404).json({ message: "Transaction not found" })

  if (transaction.status !== "SHIPPED")
    return res.status(400).json({ message: "Transaction not shipped" })

  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex")

  transaction.deliveryOtp = {
    hash: hashedOtp,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
  }

  await transaction.save()

  await sendEmail({
  to: transaction.buyerId.email,
  subject: "TrustChain – Delivery Confirmation OTP",
  html: `
    <div style="
      font-family: Arial, Helvetica, sans-serif;
      background-color: #f9fafb;
      padding: 24px;
    ">
      <div style="
        max-width: 520px;
        margin: auto;
        background: #ffffff;
        border-radius: 10px;
        padding: 32px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.06);
      ">
        <h2 style="
          color: #0A2540;
          margin-bottom: 12px;
        ">
          Delivery Confirmation
        </h2>

        <p style="color: #374151; font-size: 15px;">
          Hello <b>${transaction.buyerId.name}</b>,
        </p>

        <p style="color: #374151; font-size: 15px;">
          Use the OTP below to confirm that your order has been successfully delivered:
        </p>

        <div style="
          margin: 24px 0;
          text-align: center;
        ">
          <span style="
            display: inline-block;
            font-size: 32px;
            letter-spacing: 6px;
            font-weight: bold;
            color: #16A34A;
            background: #ECFDF5;
            padding: 14px 22px;
            border-radius: 8px;
          ">
            ${otp}
          </span>
        </div>

        <p style="color: #374151; font-size: 14px;">
          This OTP is valid for <b>5 minutes</b>.
        </p>

        <p style="
          color: #6B7280;
          font-size: 13px;
          margin-top: 20px;
        ">
          If you did not request this confirmation, you can safely ignore this email.
        </p>

        <hr style="margin: 24px 0; border: none; border-top: 1px solid #E5E7EB;" />

        <p style="font-size: 13px; color: #6B7280;">
          — TrustChain Team<br />
          <span style="font-size: 12px;">
            Secured Escrow • Verified Delivery
          </span>
        </p>
      </div>
    </div>
  `,
})


  res.json({ message: "OTP sent successfully" })
}


export const verifyDeliveryOtp = async (req, res) => {
  const { transactionId } = req.params
  const { otp } = req.body

  const transaction = await Transaction.findById(transactionId)
    .populate("buyerId", "name email")
    .populate("vendorId", "name email")
    .populate("productId", "name")

  if (!transaction)
    throw new AppError("Transaction not found", 404)

  if (transaction.status !== "SHIPPED")
    throw new AppError(
      "Transaction not eligible for delivery confirmation",
      400
    )

  if (!transaction.deliveryOtp?.hash)
    throw new AppError("OTP not requested", 400)

  if (Date.now() > transaction.deliveryOtp.expiresAt)
    throw new AppError("OTP expired", 400)

  const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex")

  if (hashedOtp !== transaction.deliveryOtp.hash)
    throw new AppError("Invalid OTP", 400)

  /* ============================
     1️⃣ MARK DELIVERY + ESCROW
  ============================ */

  transaction.status = "DELIVERED"
  transaction.deliveredAt = new Date()

  transaction.escrow.status = "VERIFIED"
  transaction.escrow.verifiedAt = new Date()

  transaction.deliveryOtp = { hash: null, expiresAt: null }

  /* ============================
     2️⃣ BUILD DELIVERY PROOF DATA
  ============================ */

  if (!transaction.shippingProof?.cid) {
    throw new AppError("Shipping proof missing", 400)
  }

  const proofPayload = {
    transactionId: transaction._id.toString(),
    orderId: transaction.orderId,
    productName: transaction.productId.name,
    buyerName: transaction.buyerId.name,
    vendorName: transaction.vendorId.name,
    deliveredAt: new Date().toISOString(),
    shippingCid: transaction.shippingProof.cid,
  }

  /* ============================
     3️⃣ HASH DELIVERY PROOF
  ============================ */

  const proofHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(proofPayload))
    .digest("hex")

  /* ============================
     4️⃣ STORE ON BLOCKCHAIN
  ============================ */

  const proof = await storeProofOnChain({
    cid: transaction.shippingProof.cid,
    fileHash: proofHash,
  })

  /* ============================
     5️⃣ SAVE HASHES IN DB
  ============================ */

  transaction.deliveryProofHash = proofHash
  transaction.deliveryProofTxHash = proof.txHash

  await transaction.save()

  await logUserEvent({
  userId: transaction.buyerId,
  title: "Delivery Confirmed",
  description: `Order ${transaction.orderId} delivered successfully`,
  mode: "buyer",
  type: "order",
});

  /* ============================
     6️⃣ UPDATE ORDERREQUEST
  ============================ */

  await OrderRequest.findOneAndUpdate(
    { transactionId: transaction._id },
    {
      $set: {
        status: "DELIVERED",
        deliveredAt: new Date(),
      },
    }
  )

  /* ============================
     7️⃣ TRUST UPDATE
  ============================ */

  await applyTrustEvent({
    userId: transaction.vendorId,
    eventKey: "VENDOR_SUCCESSFUL_DELIVERY",
    referenceId: transaction._id.toString(),
  })

  /* ============================
     8️⃣ AUTO RELEASE ESCROW
  ============================ */

  setTimeout(() => {
    processEscrowRelease(transaction._id)
  }, 0)

  res.json({
    message: "Delivery confirmed & blockchain proof stored",
    transaction,
    blockchainProof: {
      hash: proofHash,
      txHash: proof.txHash,
    },
  })
}


export const getMyTransactions = async (req, res) => {
  const userId = req.user._id

  const transactions = await Transaction.find({
  $or: [
    { buyerId: userId },
    { vendorId: userId }
  ]
})
  .populate("buyerId", "name email")
  .populate("vendorId", "name email")
  .populate("productId", "name description")   // ⭐ ADD THIS
  .sort({ updatedAt: -1 })

  res.json(transactions)
}

export const getTransactionById = async (req, res) => {
  const { transactionId } = req.params

  const tx = await Transaction.findById(transactionId)
    .populate("buyerId", "name email")
    .populate("vendorId", "name email")

  if (!tx) {
    throw new AppError("Transaction not found", 404)
  }

  // Allow only buyer or vendor
  if (
    tx.buyerId._id.toString() !== req.user._id.toString() &&
    tx.vendorId._id.toString() !== req.user._id.toString()
  ) {
    throw new AppError("Unauthorized", 403)
  }

  res.json(tx)
}

export const getTransactionSummary = async (req, res) => {
  const userId = req.user._id
  const { role } = req.query // buyer | vendor

  if (!role || !["buyer", "vendor"].includes(role)) {
    throw new AppError("Role must be buyer or vendor", 400)
  }

  // 🎯 Role based filter
  const filter =
    role === "buyer"
      ? { buyerId: userId }
      : { vendorId: userId }

  const transactions = await Transaction.find(filter)

  const totalTransactions = transactions.length

  // ✅ Completed = Delivered or Released
  const completedTransactions = transactions.filter(
    tx => tx.status === "DELIVERED" || tx.status === "RELEASED"
  ).length

  // 💰 Total volume = sum of paid+ states
  const paidStatuses = [
    "PAID",
    "SHIPPED",
    "DELIVERED",
    "RELEASED"
  ]

  const totalVolume = transactions.reduce((sum, tx) => {
    if (paidStatuses.includes(tx.status)) {
      return sum + tx.amount
    }
    return sum
  }, 0)

  res.json({
    role,
    totalTransactions,
    completedTransactions,
    totalVolume
  })
}
