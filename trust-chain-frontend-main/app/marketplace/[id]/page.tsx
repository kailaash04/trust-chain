"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { VerifiedBadge } from "@/components/VerifiedBadge"
import { TrustScoreRing } from "@/components/TrustScoreRing"
import { useAuth } from "@/context/AuthContext"
import { getUserTrust } from "@/services/trust.service"
import { createOrderRequest } from "@/services/order.service"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { getProductById } from "@/services/product.service"
import { ShoppingCart, Package, Lock, Shield, Truck, Award, Star, Heart, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import Link from "next/link"

export default function ProductDetailPage() {
  const router = useRouter()
  const { id } = useParams()
  const [product, setProduct] = useState<any>(null)
  const [quantity, setQuantity] = useState(1)
  const { user, isAuthenticated } = useAuth()
  const [vendorTrust, setVendorTrust] = useState<number | null>(null)
  const [ringSize, setRingSize] = useState<"sm" | "md" | "lg">("md")
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmChecked, setConfirmChecked] = useState(false)
  const [showPendingInfo, setShowPendingInfo] = useState(false)
  const [pendingOrder, setPendingOrder] = useState<null | { productName: string; quantity: number; amount: number }>(null)
  const [expectedDeliveryAt, setExpectedDeliveryAt] = useState("")
  const [minDeliveryAt, setMinDeliveryAt] = useState("")

  useEffect(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    d.setHours(0, 0, 0, 0)
    const pad = (n: number) => n.toString().padStart(2, '0')
    const local = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    setMinDeliveryAt(local)
  }, [])
  const [liked, setLiked] = useState(false)

  useEffect(() => {
    if (!id) return
    
    getProductById(id as string)
      .then((res) => {
        setProduct(res)
        if (res.vendorId?._id) {
          getUserTrust(res.vendorId._id).then((trust) => setVendorTrust(trust?.overallTrustScore ?? 0))
        }
      })
      .catch(console.error)
  }, [id])

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth
      if (w >= 1024) setRingSize("lg")
      else if (w >= 768) setRingSize("md")
      else setRingSize("sm")
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  if (!product) return null

  return (
    <DashboardLayout>
      {/* Floating Back Button */}
      <div className="flex items-center justify-between mb-6">
        <Button 
          asChild 
          variant="outline" 
          className="!px-4 !py-2 hover:scale-105 transition-transform backdrop-blur-xl"
          style={{ borderColor: '#1ed76033' }}
        >
          <Link href="/marketplace" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to Marketplace</span>
          </Link>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLiked(!liked)}
          className="hover:scale-110 transition-transform"
        >
          <Heart className={`w-5 h-5 ${liked ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
        </Button>
      </div>

      {/* Hero Section with Floating Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 md:gap-8">
        {/* Left: Image Gallery */}
        <div className="xl:col-span-7 space-y-6">
          {/* Main Product Image with Glow Effect */}
          <GlassCard className="relative w-full h-72 sm:h-96 md:h-[32rem] lg:h-[36rem] overflow-hidden rounded-2xl border-2 transition-all duration-500 group border-[#1ed76033]">
            <div className="absolute inset-0 animate-pulse" style={{ backgroundColor: '#1ed7600D' }} />
            <Image
              src={
                product.images?.[0]
                  ? `https://gateway.pinata.cloud/ipfs/${product.images[0]}`
                  : "/placeholder.svg"
              }
              alt={product.name}
              fill
              className="object-contain p-4 sm:p-8 group-hover:scale-105 transition-transform duration-700"
            />
            
            {/* Floating Badge */}
            <div className="absolute top-4 right-4 backdrop-blur-xl px-4 py-2 rounded-full text-xs font-bold text-white shadow-lg"
              style={{ backgroundColor: '#1ed760', boxShadow: '0 10px 20px rgba(30,215,96,0.25)' }}>
              {product.stock} Available
            </div>
          </GlassCard>

          {/* Product Info Card */}
          <GlassCard className="p-6 md:p-8 backdrop-blur-2xl border-2 border-white/10 transition-all duration-300">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#1ed760]">
                {product.name}
              </h1>
              <div className="flex items-center gap-1 bg-yellow-500/20 px-3 py-1 rounded-full">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-semibold text-yellow-400">4.8</span>
              </div>
            </div>
            
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>

            {/* Trust Features */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/10">
              <div className="flex flex-col items-center text-center">
                <Shield className="w-6 h-6 mb-2" style={{ color: '#1ed760' }} />
                <span className="text-xs text-gray-400">Secure Payment</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Truck className="w-6 h-6 text-blue-400 mb-2" />
                <span className="text-xs text-gray-400">Fast Delivery</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Award className="w-6 h-6 text-purple-400 mb-2" />
                <span className="text-xs text-gray-400">Verified Seller</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right: Purchase Panel */}
        <aside className="xl:col-span-5 space-y-6">
          <div className="xl:sticky xl:top-24 space-y-6">
            {/* Price & Vendor Card */}
            <GlassCard className="p-6 md:p-8 backdrop-blur-2xl border-2 relative overflow-hidden border-[#1ed76033]">
              {/* Animated Background */}
              <div className="absolute inset-0" style={{ backgroundColor: '#1ed7600D', opacity: 0.5 }} />
              
              <div className="relative z-10">
                {/* Vendor Section */}
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
                  <TrustScoreRing score={vendorTrust ?? 0} size={ringSize} />
                  <div className="flex-1">
                    <p className="font-semibold text-lg text-white mb-1">{product.vendorId?.name}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      Verified Vendor
                    </p>
                  </div>
                </div>

                {/* Price Display */}
                <div className="mb-6">
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Price</p>
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl md:text-5xl font-black text-[#1ed760]">
                      ₹{product.price}
                    </span>
                    <span className="text-lg text-gray-500 line-through">₹{Math.round(product.price * 1.3)}</span>
                  </div>
                  <div className="mt-2 inline-block px-3 py-1 rounded-full" style={{ backgroundColor: '#1ed76033' }}>
                    <span className="text-xs font-bold" style={{ color: '#1ed760' }}>Save {Math.round(23)}%</span>
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-300 mb-3">
                    Quantity
                  </label>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="h-12 w-12 rounded-xl border-green-500/30 hover:border-green-500 hover:bg-green-500/10"
                    >
                      -
                    </Button>
                    <Input
                      type="number"
                      min={1}
                      max={product.stock}
                      value={quantity ?? ''}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="text-center h-12 text-lg font-bold border-green-500/30 focus:border-green-500 bg-black/20"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="h-12 w-12 rounded-xl border-green-500/30 hover:border-green-500 hover:bg-green-500/10"
                    >
                      +
                    </Button>
                  </div>
                </div>

                {/* Delivery Date */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-300 mb-3">
                    Expected Delivery
                  </label>
                  <Input
                    type="datetime-local"
                    value={expectedDeliveryAt ?? ''}
                    onChange={(e) => setExpectedDeliveryAt(e.target.value)}
                    min={minDeliveryAt}
                    className="h-12 border-green-500/30 focus:border-green-500 bg-black/20"
                  />
                </div>

                {/* Total Price */}
                <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-xl p-4 mb-6 border border-green-500/20">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Total Amount</span>
                    <span className="text-2xl font-bold text-green-400">₹{product.price * quantity}</span>
                  </div>
                </div>

                {/* Buy Button */}
                <Button
                  className="w-full h-14 text-lg font-bold shadow-lg hover:shadow-green-500/70 transition-all duration-300 hover:scale-105 rounded-xl"
                  style={{ backgroundColor: '#1ed760', color: '#000' }}
                  onClick={() => {
                    if (!isAuthenticated) {
                      router.push('/login')
                      return
                    }

                    const isBuyer = user?.role === 'buyer' || user?.activeRole === 'buyer'
                    if (!isBuyer) {
                      toast.error('Switch to Buyer mode to place an order')
                      return
                    }

                    if (user?.kyc?.status !== 'verified') {
                      toast.error('KYC verification required to place orders')
                      return
                    }

                    if (!expectedDeliveryAt) {
                      toast.error('Please select expected delivery date & time')
                      return
                    }

                    if (minDeliveryAt && new Date(expectedDeliveryAt) < new Date(minDeliveryAt)) {
                      toast.error('Please select expected delivery date & time from tomorrow onwards')
                      return
                    }

                    setShowPendingInfo(true)
                    setPendingOrder({ productName: product.name, quantity, amount: product.price * quantity })

                    createOrderRequest({ productId: product._id, quantity, expectedDeliveryAt })
                      .then(() => {
                        toast.success('Order request sent to vendor')
                        setExpectedDeliveryAt('')
                      })
                      .catch(() => {
                        toast.error('Failed to send order request')
                        setShowPendingInfo(false)
                        setPendingOrder(null)
                      })
                  }}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" /> 
                  Buy Now
                </Button>
              </div>
            </GlassCard>

            {/* Additional Info Card */}
            <GlassCard className="p-6 backdrop-blur-2xl border-2 border-white/10">
              <h3 className="font-semibold text-lg mb-4 text-white">Why Buy From Us?</h3>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-green-400" />
                  </div>
                  <span>100% Secure Blockchain Transactions</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <Truck className="w-4 h-4 text-blue-400" />
                  </div>
                  <span>Express Delivery Available</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <Award className="w-4 h-4 text-purple-400" />
                  </div>
                  <span>Verified Product Authenticity</span>
                </li>
              </ul>
            </GlassCard>
          </div>
        </aside>
      </div>

      {/* Confirm Order Dialog */}
      {showConfirm && (
        <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Place Order</DialogTitle>
            </DialogHeader>

            <div className="space-y-3">
              <p className="font-semibold">{product.name}</p>

              <Input
                type="number"
                min={1}
                max={product.stock}
                value={quantity ?? ''}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />

              <Input
                type="datetime-local"
                value={expectedDeliveryAt ?? ''}
                onChange={(e) => setExpectedDeliveryAt(e.target.value)}
                min={minDeliveryAt}
                className="mt-2"
              />

              <p className="text-lg font-bold">Total: ₹{product.price * quantity}</p>

              {confirmChecked && (
                <div className="mt-4 border-t pt-4">
                  <p className="text-sm text-muted-foreground">Ready to send order request to vendor.</p>
                </div>
              )}
            </div>

            <DialogFooter>
              {!confirmChecked ? (
                <Button
                  onClick={() => {
                    if (user?.kyc?.status !== 'verified') {
                      toast.error('KYC verification required to place orders')
                      return
                    }

                    if (!expectedDeliveryAt) {
                      toast.error('Please select expected delivery date & time')
                      return
                    }

                    if (minDeliveryAt && new Date(expectedDeliveryAt) < new Date(minDeliveryAt)) {
                      toast.error('Please select expected delivery date & time from tomorrow onwards')
                      return
                    }

                    setShowConfirm(false)
                    setShowPendingInfo(true)
                    setPendingOrder({ productName: product.name, quantity, amount: product.price * quantity })

                    // backend call
                    createOrderRequest({ productId: product._id, quantity, expectedDeliveryAt })
                      .then(() => {
                        toast.success('Order request sent to vendor')
                        setExpectedDeliveryAt('')
                      })
                      .catch(() => {
                        toast.error('Failed to send order request')
                        setShowPendingInfo(false)
                        setPendingOrder(null)
                      })
                  }}
                >
                  Place Order
                </Button>
              ) : (
                <Button disabled>Sending…</Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Pending Info Dialog */}
      {showPendingInfo && pendingOrder && (
        <Dialog open={showPendingInfo} onOpenChange={(open) => { if (!open) { setShowPendingInfo(false); setPendingOrder(null) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-green-400">Order Request Sent</DialogTitle>
            </DialogHeader>

            <div className="space-y-3 text-sm">
              <p className="text-muted-foreground">⏳ Waiting for vendor approval</p>

              <div className="border rounded-lg p-3 bg-black/40">
                <p><b>Product:</b> {pendingOrder.productName}</p>
                <p><b>Quantity:</b> {pendingOrder.quantity}</p>
                <p><b>Total:</b> ₹{pendingOrder.amount}</p>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => { window.location.reload() }}>
                Continue Browsing
              </Button>

              <Button onClick={() => router.push('/buyer/orders')}>Go to My Orders</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  )
}