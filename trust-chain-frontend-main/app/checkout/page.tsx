"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { EscrowTimeline } from "@/components/EscrowTimeline"
import { useAuth } from "@/context/AuthContext"
import { mockProducts } from "@/data/mockData"
import { CreditCard, Shield, Lock, Check, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"

export default function CheckoutPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "blockchain">("razorpay")
  const [processing, setProcessing] = useState(false)

  const productId = searchParams.get("productId")
  const quantity = Number(searchParams.get("quantity")) || 1

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, router])

  if (!isAuthenticated) {
    return null
  }

  const product = mockProducts.find((p) => p.id === productId)

  if (!product) {
    return (
      <DashboardLayout>
        <GlassCard className="text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Invalid Checkout</h2>
          <p className="text-muted-foreground mb-6">Please select a product from the marketplace.</p>
          <Button asChild>
            <a href="/marketplace">Go to Marketplace</a>
          </Button>
        </GlassCard>
      </DashboardLayout>
    )
  }

  const subtotal = product.price * quantity
  const escrowFee = Math.round(subtotal * 0.02)
  const total = subtotal + escrowFee

  const handlePlaceOrder = async () => {
    setProcessing(true)
    // TODO: Integrate with payment gateway and smart contract
    await new Promise((resolve) => setTimeout(resolve, 2000))
    router.push("/buyer/orders?new=true")
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Checkout</h1>
          <p className="text-muted-foreground">Complete your purchase with escrow protection</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Information */}
            <GlassCard>
              <h2 className="text-xl font-bold mb-4">Delivery Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Full Name</label>
                  <Input defaultValue={user?.name} className="bg-background/50" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Email</label>
                  <Input defaultValue={user?.email} className="bg-background/50" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Delivery Address</label>
                  <textarea
                    className="w-full px-3 py-2 rounded-lg bg-background/50 border border-border min-h-24"
                    placeholder="Enter your full delivery address"
                    defaultValue="123 Business Park, Tech City, Mumbai - 400001"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Phone Number</label>
                    <Input placeholder="+91 98765 43210" className="bg-background/50" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">GST Number (Optional)</label>
                    <Input placeholder="22AAAAA0000A1Z5" className="bg-background/50" />
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Payment Method */}
            <GlassCard>
              <h2 className="text-xl font-bold mb-4">Payment Method</h2>
              <div className="space-y-3">
                <button
                  onClick={() => setPaymentMethod("razorpay")}
                  className={`w-full p-4 rounded-lg border-2 transition-all flex items-start gap-4 text-left ${
                    paymentMethod === "razorpay"
                      ? "border-primary bg-primary/5 glow-green"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      paymentMethod === "razorpay" ? "border-primary" : "border-muted-foreground"
                    }`}
                  >
                    {paymentMethod === "razorpay" && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold">Razorpay Escrow</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">Recommended</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Pay securely via UPI, Cards, or Net Banking. Funds held in escrow until delivery.
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => setPaymentMethod("blockchain")}
                  className={`w-full p-4 rounded-lg border-2 transition-all flex items-start gap-4 text-left ${
                    paymentMethod === "blockchain"
                      ? "border-primary bg-primary/5 glow-green"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      paymentMethod === "blockchain" ? "border-primary" : "border-muted-foreground"
                    }`}
                  >
                    {paymentMethod === "blockchain" && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Shield className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold">Blockchain Escrow (Ethereum Sepolia)</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Direct smart contract payment. Requires MetaMask wallet connection.
                    </p>
                  </div>
                </button>
              </div>
            </GlassCard>

            {/* Escrow Explanation */}
            <GlassCard className="glow-green">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">How Escrow Protection Works</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Your payment is held securely and only released to the vendor after you confirm delivery. This
                    ensures both buyer and seller protection throughout the transaction.
                  </p>
                </div>
              </div>
              <EscrowTimeline status="initiated" />
            </GlassCard>
          </div>

          {/* Right Column - Order Summary */}
          <div className="space-y-6">
            <GlassCard>
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>

              <div className="space-y-4">
                <div className="flex gap-3 pb-4 border-b border-border">
                  <div className="relative w-20 h-20 bg-muted/50 rounded-lg overflow-hidden flex-shrink-0">
                    <Image src={product.image || "/placeholder.svg"} alt={product.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm mb-1">{product.name}</h3>
                    <p className="text-xs text-muted-foreground mb-2">by {product.vendorName}</p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">Qty:</span> {quantity}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Escrow Fee (2%)</span>
                    <span>₹{escrowFee.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="pt-2 border-t border-border flex items-center justify-between">
                    <span className="font-semibold">Total</span>
                    <span className="text-2xl font-bold text-primary">₹{total.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <Button className="w-full gap-2" size="lg" onClick={handlePlaceOrder} disabled={processing}>
                  {processing ? (
                    "Processing..."
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      Place Order with Escrow
                      <ChevronRight className="w-5 h-5" />
                    </>
                  )}
                </Button>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Blockchain verified transaction</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Secure escrow payment</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Buyer protection guaranteed</span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
