"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Search } from "lucide-react"
import { toast } from "sonner"

import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { VerifiedBadge } from "@/components/VerifiedBadge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { useAuth } from "@/context/AuthContext"
import { getMarketplaceProducts } from "@/services/product.service"
import { createOrderRequest } from "@/services/order.service"
import { getUserTrust, getDashboardSummary } from "@/services/trust.service"

/* ---------------- OPTIONS ---------------- */

const CATEGORY_OPTIONS = [
  "All Categories",
  "Electronics",
  "Cereals & Grains",
  "Agriculture",
  "Fruits & Vegetables",
  "Textiles",
  "Machinery",
  "Construction Materials",
  "Chemicals",
  "Other",
]

const PRICE_OPTIONS = [
  { label: "All Prices", value: "" },
  { label: "Under ₹1,000", value: "under_1k" },
  { label: "₹1,000 – ₹10,000", value: "1k_10k" },
  { label: "₹10,000 – ₹50,000", value: "10k_50k" },
  { label: "Above ₹50,000", value: "above_50k" },
]

const TRUST_OPTIONS = [
  { label: "Any Trust", value: 0 },
  { label: "TrustScore 70+", value: 70 },
  { label: "TrustScore 80+", value: 80 },
  { label: "TrustScore 90+", value: 90 },
]

const selectClass =
  "px-4 py-2 rounded-lg bg-black/60 text-green-400 border border-green-500/30 focus:outline-none focus:ring-2 focus:ring-green-500"

const optionClass = "bg-[#0b0f0e] text-green-300"

/* ---------------- PAGE ---------------- */

export default function MarketplacePage() {
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()

  const buyerKycStatus = user?.kyc?.status

  const [products, setProducts] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [priceRange, setPriceRange] = useState("")
  const [minTrustScore, setMinTrustScore] = useState(0)

  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [quantity, setQuantity] = useState(1)

  const [vendorTrusts, setVendorTrusts] = useState<Record<string, number>>({})

  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmChecked, setConfirmChecked] = useState(false)

  const [showOrderRequestConfirm, setShowOrderRequestConfirm] = useState(false)
  const [showPendingInfo, setShowPendingInfo] = useState(false)
  const [pendingOrder, setPendingOrder] = useState<{
    productName: string
    quantity: number
    amount: number
  } | null>(null)
  const [expectedDeliveryAt, setExpectedDeliveryAt] = useState("")

  /* ---------------- FETCH ---------------- */

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login")
      return
    }

    if (isAuthenticated) {
      getMarketplaceProducts().then((data) => {
        const filtered = data.filter(
          (p: any) => p.vendorId._id !== user?.id
        )
        setProducts(filtered)
      })
    }
  }, [loading, isAuthenticated, user, router])

  // fetch trust scores per vendor using per-vendor endpoint
  useEffect(() => {
    const vendorIds = Array.from(new Set(products.map((p) => p.vendorId._id)))
    vendorIds.forEach((id) => {
      if (!id) return
      if (vendorTrusts[id] !== undefined) return

      getUserTrust(id)
        .then((res) => {
          const score = res?.vendorTrustScore ?? 0
          setVendorTrusts((s) => ({ ...s, [id]: Number(score) || 0 }))
        })
        .catch(() => setVendorTrusts((s) => ({ ...s, [id]: 0 })))
    })
  }, [products])

  /* ---------------- FILTER ---------------- */

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory =
      !selectedCategory ||
      selectedCategory === "All Categories" ||
      p.category === selectedCategory

    const matchesTrust = (vendorTrusts[p.vendorId._id] ?? 0) >= minTrustScore

    let matchesPrice = true
    if (priceRange === "under_1k") matchesPrice = p.price < 1000
    else if (priceRange === "1k_10k") matchesPrice = p.price <= 10000
    else if (priceRange === "10k_50k") matchesPrice = p.price <= 50000
    else if (priceRange === "above_50k") matchesPrice = p.price > 50000

    return matchesSearch && matchesCategory && matchesTrust && matchesPrice
  })

  if (loading || !user) return null

  /* ---------------- UI ---------------- */

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-4xl font-bold">Marketplace</h1>

        {/* KYC WARNING */}
        {buyerKycStatus !== "verified" && (
          <GlassCard className="border border-yellow-500/30 bg-yellow-500/5">
            <p className="text-sm text-yellow-400">
              {buyerKycStatus === "pending"
                ? "Your KYC verification is in progress. You cannot place orders until it is approved."
                : "Your KYC was rejected. Please update your KYC details to place orders."}
            </p>
          </GlassCard>
        )}

        {/* SEARCH + FILTERS */}
        <GlassCard>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-4">
              <select className={selectClass} value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c} className={optionClass}>{c}</option>
                ))}
              </select>

              <select className={selectClass} value={priceRange} onChange={(e) => setPriceRange(e.target.value)}>
                {PRICE_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value} className={optionClass}>{p.label}</option>
                ))}
              </select>

              <select className={selectClass} value={minTrustScore} onChange={(e) => setMinTrustScore(Number(e.target.value))}>
                {TRUST_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value} className={optionClass}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>

        {/* PRODUCTS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredProducts.map((p) => (
            <div
              key={p._id}
              className="cursor-pointer"
              onClick={() => router.push(`/marketplace/${p._id}`)}
            >
              <GlassCard className="flex flex-col h-full pb-4">
                <div className="relative w-full h-44 sm:h-44 md:h-48 mb-4 overflow-hidden rounded-lg">
                  <Image
                    src={p.images?.[0]
                      ? `https://gateway.pinata.cloud/ipfs/${p.images[0]}`
                      : "/placeholder.svg"}
                    alt={p.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <h3 className="font-semibold text-lg md:text-xl">{p.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{p.description}</p>

                <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center mt-3">
                  <div>
                    <p className="text-sm font-medium">{p.vendorId.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <VerifiedBadge verified size="sm" />
                      <div
                        className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center bg-black/50 text-xs md:text-xs font-semibold border"
                        style={{ color: "#1ed760", borderColor: "#1ed760", borderWidth: 1 }}
                      >
                        {vendorTrusts[p.vendorId._id] ?? "--"}
                      </div>
                      {/* <span className="text-[10px] text-blue-400">Vendor Trust</span> */}
                    </div>
                  </div>
                  <p className="font-bold text-green-400 mt-2 sm:mt-0">₹{p.price}</p>
                </div>

                <div className="mt-2 text-left">
                  <p className="text-xs text-muted-foreground">{p.stock} in stock</p>
                </div>
                {/* <div className="mt-3">
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(`/marketplace/${p._id}`)
                    }}
                  >
                    Order
                  </Button>
                </div> */}
              </GlassCard>
            </div>
          ))}
        </div>

        {/* PLACE ORDER MODAL */}
        {selectedProduct && (
          <Dialog
            open={!!selectedProduct}
            onOpenChange={(open) => {
              if (!open) setSelectedProduct(null)
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Place Order</DialogTitle>
              </DialogHeader>

              <div className="space-y-3">
                <p className="font-semibold">{selectedProduct.name}</p>

                <Input
                  type="number"
                  min={1}
                  max={selectedProduct.stock}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />

                <p className="text-lg font-bold">
                  Total: ₹{selectedProduct.price * quantity}
                </p>
              </div>
              <Input
                type="datetime-local"
                value={expectedDeliveryAt}
                onChange={(e) => setExpectedDeliveryAt(e.target.value)}
                className="mt-2"
              />

              <p className="text-xs text-muted-foreground">
                Expected delivery deadline for vendor
              </p>

              {showConfirm && (
                <div className="mt-4 border-t pt-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={confirmChecked}
                      onChange={(e) => setConfirmChecked(e.target.checked)}
                    />
                    I confirm this order
                  </label>
                </div>
              )}

              <DialogFooter>
                {!showConfirm ? (
                  <Button
                    onClick={() => {
                      if (buyerKycStatus !== "verified") {
                        toast.error("KYC verification required to place orders")
                        return
                      }

                      if (!expectedDeliveryAt) {
                        toast.error("Please select expected delivery date & time")
                        return
                      }

                      setShowConfirm(true)
                    }}
                  >
                    Place Order
                  </Button>

                ) : (
                  <Button
                    disabled={!confirmChecked}
                    onClick={() => {
                      setShowConfirm(false)
                      setShowOrderRequestConfirm(true)
                    }}
                  >
                    Send Order Request
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* CONFIRM ORDER REQUEST */}
        {showOrderRequestConfirm && selectedProduct && (
          <Dialog
            open={showOrderRequestConfirm}
            onOpenChange={setShowOrderRequestConfirm}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Order Request</DialogTitle>
              </DialogHeader>

              <div className="space-y-3 text-sm">
                <p>This order will be sent to the vendor for approval.</p>
                <p className="text-muted-foreground">
                  Payment will be required only after vendor acceptance.
                </p>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowOrderRequestConfirm(false)}>
                  Cancel
                </Button>

                <Button
                  onClick={async () => {
                    console.log("CONFIRM & SEND CLICKED")

                    // ✅ 1. Create pending order UI state FIRST
                    setPendingOrder({
                      productName: selectedProduct.name,
                      quantity,
                      amount: selectedProduct.price * quantity,
                    })

                    // ✅ 2. Close all product-related dialogs
                    setShowOrderRequestConfirm(false)
                    setSelectedProduct(null)
                    setShowConfirm(false)
                    setConfirmChecked(false)

                    // ✅ 3. Show waiting UI
                    setShowPendingInfo(true)

                    // ✅ 4. Backend call (async, non-blocking)
                    try {
                      await createOrderRequest({
                        productId: selectedProduct._id,
                        quantity,
                        expectedDeliveryAt,
                      })

                      toast.success("Order request sent to vendor")
                      setExpectedDeliveryAt("")
                    } catch (err) {
                      toast.error("Failed to send order request")
                    }
                  }}
                >
                  Confirm & Send
                </Button>

              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* WAITING FOR VENDOR MODAL */}
        {showPendingInfo && pendingOrder && (
          <Dialog
            open={showPendingInfo}
            onOpenChange={(open) => {
              if (!open) {
                setShowPendingInfo(false)
                setPendingOrder(null)
              }
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-green-400">
                  Order Request Sent
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-3 text-sm">
                <p className="text-muted-foreground">
                  ⏳ Waiting for vendor approval
                </p>

                <div className="border rounded-lg p-3 bg-black/40">
                  <p><b>Product:</b> {pendingOrder.productName}</p>
                  <p><b>Quantity:</b> {pendingOrder.quantity}</p>
                  <p><b>Total:</b> ₹{pendingOrder.amount}</p>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    // 🔄 Full refresh to reset marketplace
                    window.location.reload()
                  }}
                >
                  Continue Browsing
                </Button>

                <Button
                  onClick={() => router.push("/buyer/orders")}
                >
                  Go to My Orders
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}


      </div>
    </DashboardLayout>
  )
}
