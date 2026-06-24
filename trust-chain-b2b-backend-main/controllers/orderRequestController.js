import Product from "../models/Product.js"
import OrderRequest from "../models/OrderRequest.js"
import AppError from "../utils/AppError.js"
import mongoose from "mongoose"
import Transaction from "../models/Transaction.js"
import { logUserEvent } from "../utils/logUserEvent.js";

/* =====================================================
   CREATE ORDER (BUYER)
===================================================== */
export const createOrderRequest = async (req, res) => {
  const { productId, quantity, expectedDeliveryAt } = req.body

  if (!expectedDeliveryAt) {
    throw new AppError("Expected delivery date is required", 400)
  }

  const product = await Product.findById(productId)
  if (!product || !product.active) {
    throw new AppError("Product not available", 404)
  }

  const totalAmount = product.price * quantity

  const order = await OrderRequest.create({
    
    productId,
    buyerId: req.user._id,
    vendorId: product.vendorId,
    quantity,
    totalAmount,
    expectedDeliveryAt,
    status: "PENDING",
  })
  await logUserEvent({
  userId: req.user._id,
  title: "Order Placed",
  description: `Order request created for product ${product.name}`,
  mode: "buyer",
  type: "order",
});
await logUserEvent({
  userId: product.vendorId,
  title: "New Order Received",
  description: `New order request received from buyer`,
  mode: "vendor",
  type: "order",
});
  

  res.status(201).json(order)
}

/* =====================================================
   BUYER
===================================================== */

// Buyer: view own orders
// Buyer: view own orders
export const getBuyerOrders = async (req, res) => {
  const orders = await OrderRequest.find({
    buyerId: req.user._id,
  })
    .populate("productId", "name price")
    .populate("vendorId", "name")
    .populate({
      path: "transactionId",
      select: `
        status
        expectedDeliveryAt
        escrow.status
        escrow.releasedAt
        dispute.type
        dispute.status
        dispute.raisedAt
      `,
    })
    .sort({ createdAt: -1 })

  res.json(orders)
}

// Buyer: cancel order
export const cancelOrderRequest = async (req, res) => {
  const order = await OrderRequest.findById(req.params.orderId)

  if (!order) throw new AppError("Order not found", 404)

  if (order.buyerId.toString() !== req.user._id.toString()) {
    throw new AppError("Unauthorized", 403)
  }

  if (["SHIPPED", "DELIVERED"].includes(order.status)) {
    throw new AppError("Order cannot be cancelled at this stage", 400)
  }

  await order.deleteOne()

   // 🧾 BUYER EVENT
  await logUserEvent({
    userId: req.user._id,
    title: "Order Cancelled",
    description: `Order ${orderId} was cancelled by buyer`,
    mode: "buyer",
    type: "order",
  })

  // 🧾 VENDOR EVENT
  await logUserEvent({
    userId: vendorId,
    title: "Order Cancelled by Buyer",
    description: `Order ${orderId} was cancelled before processing`,
    mode: "vendor",
    type: "order",
  })
  
  res.json({ message: "Order cancelled successfully" })
}

/* =====================================================
   VENDOR
===================================================== */

// Vendor: view received orders
export const getVendorOrders = async (req, res) => {
  const orders = await OrderRequest.find({
    vendorId: req.user._id,
  })
    .populate("productId", "name price")
    .populate("buyerId", "name email")
    .populate("transactionId", "status escrow.status")
    .sort({ createdAt: -1 })

  res.json(orders)
}

// Vendor: accept order → create transaction + initiate escrow
export const acceptOrderRequest = async (req, res) => {
  const order = await OrderRequest.findById(req.params.orderId);

  if (!order) throw new AppError("Order not found", 404);
  if (order.vendorId.toString() !== req.user._id.toString()) {
    throw new AppError("Unauthorized", 403);
  }
  if (order.status !== "PENDING") {
    throw new AppError("Order already processed", 400);
  }

  const transaction = await Transaction.create({
    orderId: `ORD-${order._id}`,
    productId: order.productId,
    buyerId: order.buyerId,
    vendorId: order.vendorId,
    quantity: order.quantity,
    amount: order.totalAmount,

    status: "ACCEPTED",

    escrow: {
      status: "INITIATED",
      amountHeld: 0,
    },
  });

  order.status = "ACCEPTED";
  order.transactionId = transaction._id;
  await order.save();
  
  await logUserEvent({
  userId: order.vendorId,
  title: "Order Accepted",
  description: `Order ${order._id} accepted and transaction created`,
  mode: "vendor",
  type: "order",
});

  await logUserEvent({
  userId: order.buyerId,
  title: "Order Accepted by Vendor",
  description: `Your order ${order._id} has been accepted`,
  mode: "buyer",
  type: "order",
});

  res.json({ order, transaction });
};

/* =====================================================
   VENDOR DASHBOARD STATS
===================================================== */

// Vendor: status count
export const getVendorOrderStatusCount = async (req, res) => {
  try {
    const vendorId = req.user._id

    const counts = await OrderRequest.aggregate([
      {
        $match: {
          vendorId: new mongoose.Types.ObjectId(vendorId),
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ])

    const result = {
      pending: 0,
      accepted: 0,
      shipped: 0,
      delivered: 0,
    }

    counts.forEach((item) => {
      if (item._id === "PENDING") result.pending = item.count
      if (item._id === "ACCEPTED") result.accepted = item.count
      if (item._id === "SHIPPED") result.shipped = item.count
      if (item._id === "DELIVERED") result.delivered = item.count
    })

    res.json(result)
  } catch (error) {
    console.error("Status-count error:", error)
    res.status(500).json({ message: "Failed to fetch order stats" })
  }
}

/* =====================================================
   COMMON
===================================================== */

// Vendor: get order by ID (for View Details)
export const getOrderById = async (req, res) => {
  const order = await OrderRequest.findById(req.params.orderId)
    .populate("productId", "name price")
    .populate("buyerId", "name email")

  if (!order) {
    return res.status(404).json({ message: "Order not found" })
  }

  if (order.vendorId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Unauthorized" })
  }

  res.json(order)
}
