"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { useAuth } from "@/context/AuthContext"
import { Package, Truck, CheckCircle, Clock, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getBuyerOrders } from "@/services/order.service"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { cancelOrder } from "@/services/order.service"
import { payForTransaction } from "@/services/transaction.service"
import {
  sendDeliveryOtp,
  verifyDeliveryOtp,
  raiseTransactionDispute
} from "@/services/transaction.service"

/* ---------------- TYPES ---------------- */

type OrderStatus =
  | "requested"
  | "accepted"
  | "payment-pending"
  | "paid"
  | "shipped"
  | "delivered"

interface BuyerOrder {
  id: string
  transactionId: string | null
  transactionStatus?: string
  escrowStatus?: string
  escrowReleasedAt?: string | null
 expectedDeliveryAt?: string  

  hasDispute?: boolean
  disputeType?: 
    | "NOT_RECEIVED"
    | "PARTIAL_DELIVERY"
    | "DAMAGED"
    | "WRONG_ITEM"
    | "OTHER"

  productName: string
  vendorName: string
  orderDate: string
  quantity: number
  amount: number
  status: OrderStatus
  trackingId?: string
}
/* ---------------- PAGE ---------------- */

export default function BuyerOrdersPage() {
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()

  const [orders, setOrders] = useState<BuyerOrder[]>([])
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [cancelTarget, setCancelTarget] = useState<string | null>(null)
const [viewTarget, setViewTarget] = useState<BuyerOrder | null>(null)
const [payOrder, setPayOrder] = useState<BuyerOrder | null>(null)
const [paymentSuccess, setPaymentSuccess] = useState<{
  orderId: string
  paymentId: string
} | null>(null)
const [confirmChecked, setConfirmChecked] = useState(false)
const [deliveryTarget, setDeliveryTarget] = useState<BuyerOrder | null>(null)
const [otpStep, setOtpStep] = useState<"confirm" | "otp">("confirm")
const [otp, setOtp] = useState("")
const [otpLoading, setOtpLoading] = useState(false)


const [disputeTarget, setDisputeTarget] = useState<BuyerOrder | null>(null)
const [disputeType, setDisputeType] = useState<
  | "NOT_RECEIVED"
  | "PARTIAL_DELIVERY"
  | "DAMAGED"
  | "WRONG_ITEM"
  | "OTHER"
>("NOT_RECEIVED")
const [disputeMessage, setDisputeMessage] = useState("")
const [disputeImage, setDisputeImage] = useState<File | null>(null)
const [disputeLoading, setDisputeLoading] = useState(false)

  /* ---------------- AUTH + FETCH ---------------- */

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated) {
      router.replace("/login")
      return
    }

    loadOrders()
  }, [loading, isAuthenticated])

  const loadOrders = async () => {
    try {
      const data = await getBuyerOrders()
const mapped: BuyerOrder[] = data.map((o: any) => {
  const tx = o.transactionId

let uiStatus: OrderStatus = "requested"

if (tx?.status === "PAID") uiStatus = "paid"
if (tx?.status === "SHIPPED") uiStatus = "shipped"
if (tx?.status === "DELIVERED" || tx?.status === "RELEASED")
  uiStatus = "delivered"
if (o.status === "ACCEPTED") uiStatus = "accepted"

return {
  id: o._id,
  transactionId: tx?._id || null,
  transactionStatus: tx?.status || "INITIATED",

  escrowStatus: tx?.escrow?.status || "INITIATED",
  escrowReleasedAt: tx?.escrow?.releasedAt || null,
  hasDispute: !!tx?.dispute?.raisedAt,

  productName: o.productId?.name || "Product",
  vendorName: o.vendorId?.name || "Vendor",

  orderDate: o.createdAt,

  expectedDeliveryAt: tx?.expectedDeliveryAt || null,

  quantity: o.quantity,
  amount: o.totalAmount,

  status: uiStatus,
}
})


      setOrders(mapped)
    } catch (err) {
      console.error("Failed to load buyer orders", err)
    }
  }

  if (loading) return null

  /* ---------------- HELPERS ---------------- */

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "delivered":
      case "paid":
        return "text-green-400"
      case "shipped":
        return "text-blue-400"
      case "requested":
      case "payment-pending":
        return "text-yellow-400"
      default:
        return "text-muted-foreground"
    }
  }

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case "delivered":
      case "paid":
        return CheckCircle
      case "shipped":
        return Truck
      case "requested":
      case "payment-pending":
        return Clock
      default:
        return Package
    }
  }
const formatEscrowStatus = (status?: string) => {
  if (!status) return "Initiated"

  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}
  /* ---------------- DISPUTE HELPER ---------------- */

   const canRaiseDispute = (order: BuyerOrder) => {
  if (!order.transactionId) return false

  /**
   * ❌ Block ONLY if a final dispute exists
   * NOT_RECEIVED is NOT final
   */
  if (
    order.hasDispute &&
    order.disputeType !== "NOT_RECEIVED"
  ) {
    return false
  }

  /**
   * 🟡 Before delivery → first dispute
   */
  if (order.transactionStatus === "SHIPPED") {
    return true
  }

  /**
   * 🟢 After delivery → second dispute
   */
  if (order.transactionStatus === "DELIVERED") {
    return true
  }

  /**
   * ⏱️ Released → 1 hour window
   */
  if (
    order.transactionStatus === "RELEASED" &&
    order.escrowReleasedAt
  ) {
    const ONE_HOUR = 60 * 60 * 1000
    return (
      Date.now() -
        new Date(order.escrowReleasedAt).getTime()
      <= ONE_HOUR
    )
  }

  return false
}
  /* ---------------- ACTIONS (UI ONLY) ---------------- */

  const handlePayNow = async () => {
  if (!payOrder || !payOrder.transactionId || processingId) return

  try {
    setProcessingId(payOrder.transactionId)

    await new Promise((r) => setTimeout(r, 500))

    const tx = await payForTransaction(payOrder.transactionId)

    const order = orders.find(
      (o) => o.transactionId === payOrder.transactionId
    )

    setPaymentSuccess({
      orderId: order?.id || "",
      paymentId: `PAY-${tx._id.slice(-6).toUpperCase()}`,
    })

    await loadOrders()
  } catch (err) {
    console.error("Payment failed", err)
  } finally {
    setProcessingId(null)
    setPayOrder(null)
  }
}



  

  /* ---------------- UI ---------------- */

  return (
    <>
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">My Orders</h1>
          <p className="text-muted-foreground">
            Track your purchases and deliveries
          </p>
        </div>

        <div className="space-y-4">
          {orders.map((order) => {
            const StatusIcon = getStatusIcon(order.status)

            return (
              <GlassCard key={order.id} className="hover:glow-green transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    {/* HEADER */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold mb-1">
                          {order.productName}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          from {order.vendorName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-primary">
                          ₹{order.amount.toLocaleString("en-IN")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Qty: {order.quantity}
                        </p>
                      </div>
                    </div>

                    {/* META */}
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Order ID:</span>
                        <span className="font-mono">{order.id}</span>
                      </div>
                      <div className="flex items-center gap-2">
  <Clock className="w-4 h-4 text-muted-foreground" />

  {order.status === "shipped" && order.expectedDeliveryAt ? (
    <>
      <span className="text-muted-foreground">
        Expected Delivery:
      </span>
      <span>
        {formatDate(order.expectedDeliveryAt)}
      </span>
    </>
  ) : (
    <>
      <span className="text-muted-foreground">
        Ordered:
      </span>
      <span>
        {formatDate(order.orderDate)}
      </span>
    </>
  )}
</div>
                    </div>

                    {/* STATUS */}
                    <div className="mt-4 pt-4 border-t border-border flex flex-wrap items-center gap-4">
                      <div
                        className={cn(
                          "flex items-center gap-2",
                          getStatusColor(order.status)
                        )}
                      >
                        <StatusIcon className="w-5 h-5" />
                        <span className="font-semibold capitalize">
                          {order.status.replace("-", " ")}
                        </span>
                      </div>

                      <div
  className="flex items-center gap-2 cursor-pointer hover:underline"
  onClick={() => router.push("/escrow")}
>
  <Lock className="w-4 h-4 text-primary" />

  <span className="text-sm">
    Escrow:{" "}
    <span className="font-semibold text-primary">
  {formatEscrowStatus(order.escrowStatus)}
</span>
  </span>
</div>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex flex-col gap-2 md:min-w-40">
                    {/* PAY */}
{order.transactionStatus === "ACCEPTED" && (
  <>
    
    <Button
      size="sm"
      disabled={processingId === order.transactionId}
      onClick={() => setPayOrder(order)}
    >
      {processingId === order.transactionId
        ? "Processing..."
        : "Pay Now"}
    </Button>
  </>
)}

{order.transactionStatus === "PAID" && (
  <div className="text-sm font-semibold text-center">
    
    <div className="text-yellow-400">
      Awaiting vendor shipment
    </div>

    <div className="text-green-400 text-xs mt-1">
      ✔ Payment completed. Funds locked in escrow.
    </div>

  </div>
)}

                    {order.status === "shipped" && order.transactionId && (
  <Button
    size="sm"
    className="gap-2"
    onClick={() => {
      setDeliveryTarget(order)
      setOtpStep("confirm")
    }}
  >
    <CheckCircle className="w-4 h-4" />
    Confirm Delivery
  </Button>
)}

{order.status === "delivered" && (
  <div className="text-sm text-green-400 font-semibold">
    ✔ Delivery completed
  </div>
)}


                   {order.status === "requested" && (
  <div className="text-sm text-yellow-400 font-semibold">
    Awaiting vendor approval
  </div>
)}

{order.status === "requested" && (
  <Button
    size="sm"
    variant="outline"
    onClick={() => setCancelTarget(order.id)}
  >
    Cancel Order
  </Button>
)}

<Button
  size="sm"
  variant="outline"
  onClick={() => setViewTarget(order)}
>
  View Details
</Button>
{canRaiseDispute(order) && (
  <Button
    size="sm"
    variant="destructive"
    onClick={() => setDisputeTarget(order)}
  >
    Raise Dispute
  </Button>
)}
                  </div>
                </div>
              </GlassCard>
            )
          })}
        </div>

        {orders.length === 0 && (
          <GlassCard className="text-center py-12">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
            <p className="text-muted-foreground mb-6">
              Start shopping in the marketplace to see your orders here.
            </p>
            <Button asChild>
              <a href="/marketplace">Browse Products</a>
            </Button>
          </GlassCard>
        )}
      </div>

      {/* ---------------- CONFIRM DELIVERY (SEND OTP) ---------------- */}
{deliveryTarget && otpStep === "confirm" && (
  <Dialog open>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Confirm Delivery</DialogTitle>
      </DialogHeader>

      <p className="text-sm text-muted-foreground">
        We will send a one-time password (OTP) to your registered email
        to confirm delivery.
      </p>

      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => {
            setDeliveryTarget(null)
            setOtpStep("confirm")
          }}
        >
          Cancel
        </Button>

        <Button
          disabled={otpLoading}
          onClick={async () => {
            try {
              setOtpLoading(true)
              await sendDeliveryOtp(deliveryTarget.transactionId!)
              setOtpStep("otp")
            } catch (err) {
              console.error("Failed to send OTP", err)
            } finally {
              setOtpLoading(false)
            }
          }}
        >
          {otpLoading ? "Sending OTP..." : "Send OTP"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}

{/* ---------------- VERIFY DELIVERY OTP ---------------- */}
{deliveryTarget && otpStep === "otp" && (
  <Dialog open>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Enter OTP</DialogTitle>
      </DialogHeader>

      <p className="text-sm text-muted-foreground">
        Enter the 6-digit OTP sent to your registered email address.
      </p>

      <input
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        maxLength={6}
        className="mt-4 w-full rounded-md border bg-background px-3 py-2
                   text-center text-lg tracking-widest"
        placeholder="••••••"
      />

      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => {
            setDeliveryTarget(null)
            setOtp("")
            setOtpStep("confirm")
          }}
        >
          Cancel
        </Button>

        <Button
          disabled={otp.length !== 6}
          onClick={async () => {
            try {
              await verifyDeliveryOtp(
                deliveryTarget.transactionId!,
                otp
              )

              setDeliveryTarget(null)
              setOtp("")
              setOtpStep("confirm")
              await loadOrders()
            } catch (err) {
              console.error("OTP verification failed", err)
            }
          }}
        >
          Verify & Complete
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}

      
      {/* ---------------- CANCEL ORDER CONFIRM ---------------- */}
{cancelTarget && (
  <Dialog open onOpenChange={() => setCancelTarget(null)}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Cancel Order?</DialogTitle>
      </DialogHeader>

      <p className="text-sm text-muted-foreground">
        Are you sure you want to cancel this order?
      </p>

      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => setCancelTarget(null)}
        >
          No
        </Button>

        <Button
          onClick={async () => {
            await cancelOrder(cancelTarget)
            setCancelTarget(null)
            loadOrders()
          }}
        >
          Yes, Cancel
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}
{/* ---------------- VIEW ORDER DETAILS ---------------- */}
{viewTarget && (
  <Dialog open onOpenChange={() => setViewTarget(null)}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Order Details</DialogTitle>
      </DialogHeader>

      <div className="space-y-2 text-sm">
  <p><b>Product:</b> {viewTarget.productName}</p>
  <p><b>Vendor:</b> {viewTarget.vendorName}</p>

  {/* 📅 Always show ordered date */}
  <p>
    <b>Ordered On:</b>{" "}
    {formatDate(viewTarget.orderDate)}
  </p>

  {/* 🚚 Show only after vendor ships */}
  {viewTarget.status === "shipped" &&
    viewTarget.expectedDeliveryAt && (
      <p className="text-blue-400 font-medium">
        <b>Expected Delivery:</b>{" "}
        {formatDate(viewTarget.expectedDeliveryAt)}
      </p>
    )}

  {/* ✅ After delivery still show expected (for record) */}
  {viewTarget.status === "delivered" &&
    viewTarget.expectedDeliveryAt && (
      <p className="text-green-400 font-medium">
        <b>Delivered (Expected):</b>{" "}
        {formatDate(viewTarget.expectedDeliveryAt)}
      </p>
    )}

  <p><b>Quantity:</b> {viewTarget.quantity}</p>
  <p><b>Total:</b> ₹{viewTarget.amount}</p>
  <p className="capitalize">
    <b>Status:</b> {viewTarget.status}
  </p>
</div>
      <DialogFooter>
        <Button onClick={() => setViewTarget(null)}>Close</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}

{/* ---------------- RAISE DISPUTE ---------------- */}
{disputeTarget && (
  <Dialog open onOpenChange={() => setDisputeTarget(null)}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Raise a Dispute</DialogTitle>
      </DialogHeader>

      <div className="space-y-4 text-sm">
        {/* Dispute Reason */}
<div>
  <label
    htmlFor="dispute-reason"
    className="block mb-1 text-muted-foreground"
  >
    Dispute Reason
  </label>

  <select
    id="dispute-reason"
    value={disputeType}
    onChange={(e) =>
      setDisputeType(e.target.value as any)
    }
    className="w-full rounded-md border border-border bg-background px-3 py-2"
  >
    {/* BEFORE DELIVERY */}
    {disputeTarget?.transactionStatus === "SHIPPED" && (
      <option value="NOT_RECEIVED">Not received</option>
    )}

    {/* AFTER DELIVERY / RELEASE */}
    {["DELIVERED", "RELEASED"].includes(
      disputeTarget?.transactionStatus || ""
    ) && (
      <>
        <option value="PARTIAL_DELIVERY">
          Partial delivery
        </option>
        <option value="DAMAGED">Damaged item</option>
        <option value="WRONG_ITEM">Wrong item</option>
        <option value="OTHER">Other</option>
      </>
    )}
  </select>

  {/* Contextual message */}
  {disputeTarget?.transactionStatus === "SHIPPED" && (
    <p className="text-xs text-yellow-400 mt-1">
      ⚠ You can raise only a “Not Received” dispute before confirming delivery.
    </p>
  )}

  {["DELIVERED", "RELEASED"].includes(
    disputeTarget?.transactionStatus || ""
  ) && (
    <p className="text-xs text-muted-foreground mt-1">
      Delivery confirmed. Select the issue you faced.
    </p>
  )}
</div>
        {/* Message */}
<div>
  <label
    htmlFor="dispute-message"
    className="block mb-1 text-muted-foreground"
  >
    Explanation
  </label>

  <textarea
    id="dispute-message"
    value={disputeMessage}
    onChange={(e) => setDisputeMessage(e.target.value)}
    rows={3}
    placeholder="Briefly explain the issue..."
    className="w-full rounded-md border border-border bg-background px-3 py-2"
  />
</div>

        {/* Optional Image */}
<div>
  <label
    htmlFor="dispute-image"
    className="block mb-1 text-muted-foreground"
  >
    Upload Image (optional)
  </label>

  <input
    id="dispute-image"
    type="file"
    accept="image/*"
    onChange={(e) =>
      setDisputeImage(e.target.files?.[0] || null)
    }
  />

  {disputeImage && (
    <p className="text-xs text-green-500 mt-1">
      ✔ {disputeImage.name}
    </p>
  )}
</div>
      </div>

      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => setDisputeTarget(null)}
        >
          Cancel
        </Button>

        <Button
          variant="destructive"
          disabled={!disputeMessage || disputeLoading}
          onClick={async () => {
            try {
              setDisputeLoading(true)

              await raiseTransactionDispute(
                disputeTarget.transactionId!,
                disputeType,
                disputeMessage,
                disputeImage || undefined
              )

              setDisputeTarget(null)
              setDisputeMessage("")
              setDisputeImage(null)

              await loadOrders()
            } catch (err) {
              console.error("Failed to raise dispute", err)
            } finally {
              setDisputeLoading(false)
            }
          }}
        >
          {disputeLoading ? "Submitting..." : "Submit Dispute"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}


{/* ---------------- PAYMENT SUCCESS ---------------- */}
{paymentSuccess && (
  <Dialog open onOpenChange={() => setPaymentSuccess(null)}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Payment Successful</DialogTitle>
      </DialogHeader>

      <div className="space-y-2 text-sm">
        <p><b>Order ID:</b> {paymentSuccess.orderId}</p>

        <div className="flex items-center gap-2">
          <b>Payment ID:</b>
          <span className="font-mono">{paymentSuccess.paymentId}</span>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              navigator.clipboard.writeText(paymentSuccess.paymentId)
            }
          >
            Copy
          </Button>
        </div>
      </div>

      <DialogFooter>
        <Button onClick={() => setPaymentSuccess(null)}>Done</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}

 </DashboardLayout>
    
    {payOrder && (
  <Dialog
    open={!!payOrder}
    onOpenChange={(open) => {
      if (!open) {
        setPayOrder(null)
        setConfirmChecked(false)
      }
    }}
  >
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Confirm Payment</DialogTitle>
      </DialogHeader>

      <p className="text-sm text-muted-foreground">
        This payment will be locked in escrow until delivery is confirmed.
      </p>

      <div className="mt-4 space-y-2 text-sm">
        <p><b>Product:</b> {payOrder.productName}</p>
        <p><b>Vendor:</b> {payOrder.vendorName}</p>
        <p><b>Amount:</b> ₹{payOrder.amount}</p>
      </div>

      <label className="flex items-start gap-2 mt-4 text-sm">
        <input
          type="checkbox"
          checked={confirmChecked}
          onChange={(e) => setConfirmChecked(e.target.checked)}
        />
        <span>I understand and agree to proceed with escrow payment</span>
      </label>

      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => {
            setPayOrder(null)
            setConfirmChecked(false)
          }}
        >
          Cancel
        </Button>

        <Button
          disabled={!confirmChecked || processingId !== null}
          onClick={handlePayNow}
        >
          {processingId ? "Processing..." : "Confirm Pay"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}
    </>

  )
}
