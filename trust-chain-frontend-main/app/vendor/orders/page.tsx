"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { useAuth } from "@/context/AuthContext"
import {
  getVendorOrderStatusCount,
  acceptOrder,
} from "@/services/order.service"
import api from "@/lib/api"
import { getUserTrust } from "@/services/trust.service"

import {
  Package,
  CheckCircle,
  Clock,
  Truck,
  Lock,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { markTransactionAsShipped } from "@/services/transaction.service"

/* ---------------- TYPES ---------------- */

interface VendorOrder {
  _id: string

  transactionId:
    | null
    | {
        _id: string
        status:
          | "CREATED"
          | "ACCEPTED"
          | "PAID"
          | "SHIPPED"
          | "DELIVERED"
          | "RELEASED"
        escrow?: {
          status: "INITIATED" | "LOCKED" | "VERIFIED" | "RELEASED"
        }
      }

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

  quantity: number
  totalAmount: number

  status:
    | "PENDING"
    | "ACCEPTED"
    | "SHIPPED"
    | "DELIVERED"
    | "RELEASED"

  expectedDeliveryAt?: string
  createdAt: string
}


/* ---------------- COMPONENT ---------------- */

export default function VendorOrdersPage() {
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()

  const [orders, setOrders] = useState<VendorOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)

  const [statusCount, setStatusCount] = useState({
    pending: 0,
    accepted: 0,
    shipped: 0,
    delivered: 0,
  })

  const [statsLoading, setStatsLoading] = useState(true)

  const StatSkeleton = () => (
    <span className="inline-block w-8 h-6 rounded bg-muted animate-pulse" />
  )
  const [acceptingOrderId, setAcceptingOrderId] = useState<string | null>(null)
  const [viewOrder, setViewOrder] = useState<VendorOrder | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [shippingOrderId, setShippingOrderId] = useState<string | null>(null)
  const [shippingImage, setShippingImage] = useState<File | null>(null)

  const [expectedDeliveryAt, setExpectedDeliveryAt] = useState<string>("")

  const [buyerTrustScores, setBuyerTrustScores] = useState<Record<string, number>>({})

  /* ---------------- AUTH GUARD ---------------- */

  useEffect(() => {
    if (loading) return
    if (!user) return

    if (!isAuthenticated) {
      router.replace("/login")
      return
    }

    if (user.activeRole !== "vendor") {
      router.replace("/dashboard")
    }
  }, [loading, isAuthenticated, user, router])

  /* ---------------- FETCH STATS ---------------- */

  useEffect(() => {
    if (loading || !isAuthenticated || user?.activeRole !== "vendor") return

    setStatsLoading(true)
    getVendorOrderStatusCount()
      .then(setStatusCount)
      .finally(() => setStatsLoading(false))
  }, [loading, isAuthenticated, user])

  /* ---------------- FETCH ORDERS ---------------- */

  useEffect(() => {
    if (loading || !isAuthenticated || user?.activeRole !== "vendor") return

    setOrdersLoading(true)
    api
      .get("/api/orders/vendor")
      .then((res) => setOrders(res.data))
      .finally(() => setOrdersLoading(false))
  }, [loading, isAuthenticated, user])

  // Fetch buyer trust scores for all buyers in orders
  useEffect(() => {
    const buyerIds = Array.from(new Set(orders.map((o) => o.buyerId._id)))
    buyerIds.forEach((id) => {
      if (!id) return
      if (buyerTrustScores[id] !== undefined) return
      getUserTrust(id)
        .then((res) => {
          setBuyerTrustScores((s) => ({ ...s, [id]: Number(res?.buyerTrustScore) || 0 }))
        })
        .catch(() => setBuyerTrustScores((s) => ({ ...s, [id]: 0 })))
    })
  }, [orders])

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setViewOrder(null)
        setAcceptingOrderId(null)
        setShippingOrderId(null)
      }
    }

    window.addEventListener("keydown", handleEsc)
    return () => window.removeEventListener("keydown", handleEsc)
  }, [])

  useEffect(() => {
    if (acceptingOrderId || viewOrder || shippingOrderId) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "auto"
    }
  }, [acceptingOrderId, viewOrder, shippingOrderId])

  if (loading) return null

  /* ---------------- HELPERS ---------------- */

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "DELIVERED":
        return CheckCircle
      case "SHIPPED":
        return Truck
      case "ACCEPTED":
        return Package
      default:
        return Clock
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DELIVERED":
        return "text-green-400"
      case "SHIPPED":
        return "text-blue-400"
      case "ACCEPTED":
        return "text-primary"
      default:
        return "text-yellow-400"
    }
  }

  // Precompute icons and transaction wrapper to simplify the JSX map and avoid parser issues
  const enrichedOrders = orders.map((order) => ({
    order,
    StatusIcon: getStatusIcon(order.status),
    tx:
      order.transactionId && typeof order.transactionId !== "string"
        ? order.transactionId
        : null,
  }))

  /* ---------------- ACTIONS ---------------- */

  const handleAcceptOrder = (orderId: string) => {
    setAcceptingOrderId(orderId)
  }
  const confirmAcceptOrder = async () => {
    if (!acceptingOrderId) return

    try {
      setActionLoading(true)
      await acceptOrder(acceptingOrderId)

      const [ordersRes, statsRes] = await Promise.all([
        api.get("/api/orders/vendor"),
        getVendorOrderStatusCount(),
      ])

      setOrders(ordersRes.data)
      setStatusCount(statsRes)
    } finally {
      setActionLoading(false)
      setAcceptingOrderId(null)
    }
  }

  const handleMarkAsShipped = (transactionId: string | undefined) => {
    if (!transactionId) return

    setExpectedDeliveryAt("")
    setShippingOrderId(transactionId)
  }

  const confirmMarkAsShipped = async () => {
    if (!shippingOrderId || !shippingImage || !expectedDeliveryAt) return

    try {
      setActionLoading(true)

      await markTransactionAsShipped(
        shippingOrderId,
        shippingImage,
        expectedDeliveryAt
      )
      setExpectedDeliveryAt("")

      const [ordersRes, statsRes] = await Promise.all([
        api.get("/api/orders/vendor"),
        getVendorOrderStatusCount(),
      ])

      setOrders(ordersRes.data)
      setStatusCount(statsRes)
    } finally {
      setActionLoading(false)
      setShippingOrderId(null)
      setShippingImage(null)
    }
  }

  const handleViewDetails = (order: VendorOrder) => {
    setViewOrder(order)
  }
  const getTransactionId = (order: VendorOrder): string | null => {
    if (!order.transactionId) return null
    if (typeof order.transactionId === "string") return order.transactionId
    return order.transactionId._id
  }

  /* ---------------- UI ---------------- */

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Orders Received
          </h1>
          <p className="text-muted-foreground">
            Manage incoming orders from buyers
          </p>
        </div>

        {/* ---------- STATUS CARDS ---------- */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <GlassCard>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-400/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">
                  {statsLoading ? <StatSkeleton /> : statusCount.pending}
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Accepted</p>
                <p className="text-2xl font-bold">
                  {statsLoading ? <StatSkeleton /> : statusCount.accepted}
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-400/10 flex items-center justify-center">
                <Truck className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Shipped</p>
                <p className="text-2xl font-bold">
                  {statsLoading ? <StatSkeleton /> : statusCount.shipped}
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-400/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Delivered</p>
                <p className="text-2xl font-bold">
                  {statsLoading ? <StatSkeleton /> : statusCount.delivered}
                </p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* ---------- ORDER LIST ---------- */}
        <div className="space-y-4">
          {enrichedOrders.map(({ order, StatusIcon, tx }) => (
            <GlassCard key={order._id} className="hover:glow-green transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold mb-0">{order.productId.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="w-4 h-4" />
                        <span>from {order.buyerId.name}</span>
                        <span
                          className="ml-2 w-7 h-7 rounded-full flex items-center justify-center bg-black/50 text-xs font-semibold border"
                          style={{ color: "#1ed760", borderColor: "#1ed760", borderWidth: 1 }}
                          title="Buyer TrustScore"
                        >
                          {buyerTrustScores[order.buyerId._id] ?? "--"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Order ID:</span>
                      <span className="font-mono">{order._id}</span>
                    </div>

                    {order.expectedDeliveryAt && (
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Expected:</span>
                        <span>{formatDate(order.expectedDeliveryAt)}</span>
                      </div>
                    )}
                  </div>

<div className="mt-4 pt-4 border-t border-border flex flex-wrap items-center gap-4">
                      <div className={cn("flex items-center gap-2", getStatusColor(order.status))}>
                        <StatusIcon className="w-5 h-5" />
                        <span className="font-semibold capitalize">{order.status.toLowerCase()}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-primary" />
                        <span className="text-sm">
                          Escrow: <span className="font-semibold capitalize text-primary">{tx?.escrow?.status?.toLowerCase() ?? "initiated"}</span>
                        </span>
                      </div>


                  </div>

                </div>

                <div className="md:w-36 w-full flex flex-col items-center md:items-end gap-2">
                  <div className="w-full md:w-auto text-center md:text-right">
                    <p className="text-xl font-bold text-primary">₹{order.totalAmount.toLocaleString("en-IN")}</p>
                    <p className="text-xs text-muted-foreground">Qty: {order.quantity}</p>
                  </div>

                  {order.status === "PENDING" && (
                    <Button size="sm" className="w-full md:w-auto bg-[#1ed760] text-white hover:brightness-95 transition gap-2" onClick={() => handleAcceptOrder(order._id)}>
                      <CheckCircle className="w-4 h-4" />
                      Accept
                    </Button>
                  )}

                  {order.status === "ACCEPTED" && tx && tx.status !== "PAID" && (
                    <div className="text-sm text-center text-muted-foreground">Awaiting payment</div>
                  )}

                  {order.status === "ACCEPTED" && tx && tx.status === "PAID" && tx.escrow?.status === "LOCKED" && (
                    <Button size="sm" className="w-full md:w-auto gap-2" disabled={actionLoading} onClick={() => handleMarkAsShipped(tx._id)}>
                      <Truck className="w-4 h-4" />
                      Ship
                    </Button>
                  )}

                  {tx && tx.status === "SHIPPED" && tx.escrow?.status === "LOCKED" && (
                    <div className="text-sm text-center text-muted-foreground">Awaiting delivery</div>
                  )}

                  {tx && tx.status === "RELEASED" && tx.escrow?.status === "RELEASED" && (
                    <div className="text-sm text-green-400 font-semibold text-center">✔ Released</div>
                  )}

                  <Button size="sm" variant="outline" className="w-full md:w-auto" onClick={() => router.push(`/vendor/orders/${order._id}`)}>
                    View
                  </Button>
                </div>
              </div>
            </GlassCard>
          ))}

          {!ordersLoading && orders.length === 0 && (
            <GlassCard className="text-center py-12">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground">
                Orders from buyers will appear here.
              </p>
            </GlassCard>
          )}
        </div>
      </div>
      {/* ---------- ACCEPT ORDER MODAL ---------- */}
      {acceptingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <GlassCard className="w-full max-w-md">
            <h3 className="text-xl font-semibold mb-2">
              Confirm Order Acceptance
            </h3>

            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to accept this order?
              This will lock escrow and move the order forward.
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setAcceptingOrderId(null)}
              >
                Cancel
              </Button>

              <Button
                className="gap-2"
                onClick={confirmAcceptOrder}
                disabled={actionLoading || !acceptingOrderId}
              >
                <CheckCircle className="w-4 h-4" />
                {actionLoading ? "Accepting..." : "Confirm Accept"}
              </Button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* ---------- MARK AS SHIPPED MODAL ---------- */}
      {shippingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <GlassCard className="w-full max-w-md">
            <h3 className="text-xl font-semibold mb-2">
              Confirm Shipment
            </h3>

            <p className="text-sm text-muted-foreground mb-4">
              Upload a shipping proof image (package / invoice / courier slip).
            </p>

            {/* 📷 IMAGE INPUT */}
            <label className="text-sm text-muted-foreground mb-1 block">
              Shipping Proof Image
            </label>
            <input
              type="file"
              accept="image/*"
              className="mb-4 block w-full text-sm"
              aria-label="Upload shipping proof image"
              onChange={(e) =>
                setShippingImage(e.target.files?.[0] || null)
              }
            />
            {/* 📅 EXPECTED DELIVERY DATE */}
            <label className="text-sm text-muted-foreground mb-1 block">
              Expected Delivery Date & Time
            </label>

            <input
              type="datetime-local"
              className="mb-4 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              aria-label="Expected delivery date and time"
              value={expectedDeliveryAt}
              onChange={(e) => setExpectedDeliveryAt(e.target.value)}
            />

            {shippingImage && (
              <p className="text-xs text-green-500 mb-3">
                ✔ Image selected: {shippingImage.name}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShippingOrderId(null)
                  setShippingImage(null)
                  setExpectedDeliveryAt("")
                }}
              >
                Cancel
              </Button>

              <Button
                className="gap-2"
                onClick={confirmMarkAsShipped}
                disabled={actionLoading || !shippingImage || !expectedDeliveryAt}
              >
                <Truck className="w-4 h-4" />
                {actionLoading ? "Marking..." : "Confirm Shipped"}
              </Button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* ---------- VIEW DETAILS MODAL ---------- */}
      {viewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <GlassCard className="w-full max-w-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Order Details</h3>
              <button
                onClick={() => setViewOrder(null)}
                className="text-muted-foreground hover:text-primary"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p><strong>Product:</strong> {viewOrder.productId.name}</p>
              <p>
                <strong>Buyer:</strong> {viewOrder.buyerId.name}
                <span
                  className="ml-2 w-7 h-7 rounded-full inline-flex items-center justify-center bg-black/50 text-xs font-semibold border"
                  style={{ color: "#1ed760", borderColor: "#1ed760", borderWidth: 1 }}
                  title="Buyer TrustScore"
                >
                  {buyerTrustScores[viewOrder.buyerId._id] ?? "--"}
                </span>
              </p>
              <p><strong>Email:</strong> {viewOrder.buyerId.email}</p>
              <p><strong>Quantity:</strong> {viewOrder.quantity}</p>
              <p>
                <strong>Total:</strong>{" "}
                ₹{viewOrder.totalAmount.toLocaleString("en-IN")}
              </p>
              <p><strong>Status:</strong> {viewOrder.status}</p>
              <p><strong>Received:</strong> {formatDate(viewOrder.createdAt)}</p>

              {viewOrder.expectedDeliveryAt && (
                <p>
                  <strong>Expected Delivery:</strong>{" "}
                  {formatDate(viewOrder.expectedDeliveryAt)}
                </p>
              )}
            </div>

            <div className="flex justify-end mt-6">
              <Button onClick={() => setViewOrder(null)}>Close</Button>
            </div>
          </GlassCard>
        </div>
      )}

    </DashboardLayout>
  )
}