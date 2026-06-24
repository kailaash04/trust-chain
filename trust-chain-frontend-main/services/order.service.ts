import api from "@/lib/api"

/* =====================================================
   TYPES
===================================================== */

export type OrderStatus =
  | "PENDING"     // Order created, waiting for vendor
  | "ACCEPTED"    // Vendor accepted
  | "SHIPPED"     // Vendor shipped
  | "DELIVERED"   // Buyer confirmed delivery

export interface Order {
  _id: string

  productId: {
    _id: string
    name: string
    price: number
  }

  buyerId: {
    _id: string
    name: string
    email: string
  }

  vendorId: {
    _id: string
    name: string
  }

  quantity: number
  totalAmount: number

  status: OrderStatus

  expectedDeliveryAt: string
  createdAt: string
  updatedAt: string
}

/* =====================================================
   BUYER
===================================================== */

// Create order (already used in Marketplace)
export const createOrderRequest = async (data: {
  productId: string
  quantity: number
  expectedDeliveryAt: string
}) => {
  const res = await api.post("/api/orders", data)
  return res.data as Order
}

// Buyer: get all own orders
export const getBuyerOrders = async () => {
  const res = await api.get("/api/orders/buyer")
  return res.data as Order[]
}

// Buyer: cancel order (only if PENDING)
export const cancelOrder = async (orderId: string) => {
  const res = await api.delete(`/api/orders/${orderId}`)
  return res.data
}

// Buyer: confirm delivery (future step)
export const confirmDelivery = async (orderId: string) => {
  const res = await api.patch(`/api/orders/${orderId}/deliver`)
  return res.data
}

/* =====================================================
   VENDOR
===================================================== */

// Vendor: get all received orders
export const getVendorOrders = async () => {
  const res = await api.get("/api/orders/vendor")
  return res.data as Order[]
}

// Vendor: get status count for dashboard cards
export const getVendorOrderStatusCount = async () => {
  const res = await api.get("/api/orders/vendor/status-count")
  return res.data as {
    pending: number
    accepted: number
    shipped: number
    delivered: number
  }
}

// Vendor: accept order (PENDING → ACCEPTED)
export const acceptOrder = async (orderId: string) => {
  const res = await api.post(`/api/orders/${orderId}/accept`)
  return res.data as Order
}

// Vendor: mark shipped (ACCEPTED → SHIPPED)
export const markShipped = async (orderId: string) => {
  const res = await api.patch(`/api/orders/${orderId}/ship`)
  return res.data as Order
}

/* =====================================================
   COMMON
===================================================== */

// Vendor: view single order details
export const getVendorOrderById = async (orderId: string) => {
  const res = await api.get(`/api/orders/${orderId}`)
  return res.data
}
