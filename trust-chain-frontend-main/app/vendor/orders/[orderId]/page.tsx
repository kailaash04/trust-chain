"use client"

import { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { getVendorOrderById } from "@/services/order.service"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Truck, User, Package as PackageIcon, Copy as CopyIcon, Calendar, CheckCircle, XCircle, MapPin, DollarSign, Phone, Download, Printer, FileText, RefreshCw, ChevronDown, ChevronUp, Clock, ExternalLink } from "lucide-react"

export default function VendorOrderDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const router = useRouter()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [copied, setCopied] = useState(false)
  const [showDocs, setShowDocs] = useState(false)
  const [showChat, setShowChat] = useState(false)

  const downloadInvoice = () => {
    // placeholder: generate simple text invoice download
    const content = `Invoice for Order ${order._id}\nProduct: ${order.productId.name}\nTotal: ₹${order.totalAmount}`
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `invoice-${order._id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const refreshOrder = async () => {
    try {
      const fresh = await getVendorOrderById(orderId!)
      setOrder(fresh)
    } catch (e) {
      console.error(e)
    }
  }

  const copyToClipboard = (v: string) => {
    navigator.clipboard.writeText(v)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const getStatusProgress = (status: string) => {
    const stages = ["PLACED", "PAID", "SHIPPED", "DELIVERED", "RELEASED"]
    const idx = stages.indexOf(status)
    if (idx === -1) return 0
    return Math.round(((idx + 1) / stages.length) * 100)
  }

  const getInitials = (name?: string) => {
    if (!name) return "--"
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  }

  const markShipped = () => {
    if (!window.confirm("Are you sure you want to mark this order as shipped?")) return
    setOrder((prev: any) => (prev ? { ...prev, status: "SHIPPED" } : prev))
    // TODO: call API to persist status change
  }

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    // TODO: upload file to server/IPFS and update order.shippingProof
    setOrder((prev: any) =>
      prev
        ? {
            ...prev,
            shippingProof: { cid: `uploaded:${f.name}` },
          }
        : prev,
    )
  }

  useEffect(() => {
    if (!orderId) return

    getVendorOrderById(orderId)
      .then(setOrder)
      .catch(() => router.replace("/vendor/orders"))
      .finally(() => setLoading(false))
  }, [orderId, router])

  if (loading) return null
  if (!order) return null

  return (
    <DashboardLayout>
      <GlassCard className="space-y-4">
        {/* Decorative glass container with animated outline */}
        <div className="relative group rounded-xl overflow-hidden">
          <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-primary/10 via-accent/5 to-emerald-10 opacity-40 blur-lg transform transition-all duration-500 group-hover:opacity-80 pointer-events-none" aria-hidden />

          <div className="relative z-10 bg-background/70 backdrop-blur-sm border border-border p-4 rounded-xl shadow-2xl transition-transform duration-300 hover:-translate-y-1">
            {/* Header hero */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-28 h-28 rounded-lg overflow-hidden bg-gradient-to-br from-white/80 to-white/30 shadow-inner transform transition-transform duration-300 group-hover:scale-105">
                  {order.productId?.images?.[0] || order.productId?.image ? (
                    <img src={order.productId?.images?.[0] || order.productId?.image} alt={order.productId.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground"><PackageIcon className="w-8 h-8" /></div>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold tracking-tight">{order.productId.name}</h3>

                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <div className={`w-3 h-3 rounded-full ${order.status === 'SHIPPED' ? 'bg-primary' : 'bg-yellow-400'} ring-2 ring-white/30`} />
                        <div className="absolute -inset-1 rounded-full opacity-40 pointer-events-none">
                          <div className={`${order.status === 'SHIPPED' ? 'animate-ping' : 'animate-bounce'} w-full h-full rounded-full bg-current`} aria-hidden="true" />
                        </div>
                      </div>

                      <Badge variant="outline" className="capitalize">{order.status}</Badge>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mt-1 max-w-xl">{order.productId.description ?? 'No description'}</p>

                  <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(order.expectedDeliveryAt).toLocaleDateString('en-IN')}</div>
                    <div className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {order.shippingAddress?.city ?? 'Unknown'}</div>
                    <div className="flex items-center gap-1"><DollarSign className="w-4 h-4" /> <span className="font-semibold">₹{order.totalAmount.toLocaleString('en-IN')}</span></div>
                  </div>
                </div>
              </div>

              <div className="ml-auto flex items-center gap-3">
                <Button variant="outline" size="sm" onClick={downloadInvoice} className="flex items-center gap-2 hover:scale-105 transition-transform">
                  <Download className="w-4 h-4" /> Invoice
                </Button>

                <Button variant="ghost" size="sm" onClick={() => window.open(`#label-${order._id}`, '_blank')} className="flex items-center gap-2 hover:scale-105 transition-transform">
                  <Printer className="w-4 h-4" /> Print
                </Button>

                <Button variant="ghost" size="sm" onClick={refreshOrder} className="flex items-center gap-2 hover:scale-105 transition-transform">
                  <RefreshCw className="w-4 h-4" /> Refresh
                </Button>
              </div>
            </div>

            {/* Animated progress bar */}
            <div className="mt-4">
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 to-blue-500 transition-all" style={{ width: `${getStatusProgress(order.status)}%` }} />
                </div>
                <div className="text-xs text-muted-foreground w-16 text-right">{getStatusProgress(order.status)}%</div>
              </div>

              <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                  <div>Trusted</div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-yellow-400 animate-bounce" />
                  <div>Action required</div>
                </div>
              </div>
            </div>

            {/* Main grid */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left: Product and Details */}
              <div className="md:col-span-2 space-y-4">
                <div className="flex gap-4 items-start bg-background/50 p-3 rounded-lg border border-border hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <div className="w-28 h-28 rounded-md overflow-hidden">
                      {order.productId?.images?.[0] || order.productId?.image ? (
                        <img src={order.productId?.images?.[0] || order.productId?.image} alt={order.productId.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground"><PackageIcon className="w-8 h-8" /></div>
                      )}
                    </div>

                    <div className="absolute right-2 top-2 px-2 py-1 rounded bg-gradient-to-r from-primary to-emerald-400 text-sm font-semibold text-white shadow">₹{order.totalAmount.toLocaleString('en-IN')}</div>
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{order.productId.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{order.productId.description ?? 'No description'}</p>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Buyer</p>
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-muted/10 flex items-center justify-center font-semibold text-sm">{getInitials(order.buyerId.name)}</div>
                          <div>
                            <p className="font-semibold">{order.buyerId.name}</p>
                            <p className="text-xs text-muted-foreground">{order.buyerId.email}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Details</p>
                        <p className="text-sm"><b>Qty:</b> {order.quantity}</p>
                        <p className="text-sm"><b>Expected:</b> {new Date(order.expectedDeliveryAt).toLocaleDateString('en-IN')}</p>
                      </div>
                    </div>

                    {order.shippingProof?.cid && (
                      <div className="mt-4 p-3 rounded bg-muted/20 border border-border">
                        <p className="text-sm text-muted-foreground mb-1">Shipping Proof</p>
                        <code className="text-xs bg-background/50 px-2 py-1 rounded block">{order.shippingProof.cid}</code>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-2">
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">{order.note ?? 'No additional notes.'}</p>
                </div>
              </div>

              {/* Right: Actions & Contact */}
              <div className="md:col-span-1 space-y-4">


                <div className="p-4 rounded-lg bg-muted/30 border border-border">
                  <h4 className="font-semibold mb-2">Actions</h4>
                  <div className="flex flex-col gap-2">
                    <Button onClick={markShipped} className="w-full bg-primary text-primary-foreground hover:brightness-95 transition">
                      <Truck className="w-4 h-4 mr-2" /> Mark as Shipped
                    </Button>

                    <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} />
                    <Button variant="outline" onClick={() => fileRef.current?.click()} className="w-full">
                      Upload Shipping Proof
                    </Button>

                    <Button variant="ghost" className="w-full" onClick={() => router.back()}>
                      Back
                    </Button>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-muted/20 border border-border">
                  <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowDocs(!showDocs)}>
                    <p className="font-semibold">Documents</p>
                    {showDocs ? <ChevronUp className="transform transition-transform" /> : <ChevronDown className="transform transition-transform" />}
                  </div>

                  {showDocs && (
                    <div className="mt-3 space-y-2">
                      {order.shippingProof?.cid ? (
                        <div className="flex items-center justify-between">
                          <code className="text-xs bg-background/50 px-2 py-1 rounded">{order.shippingProof.cid}</code>
                          <div className="flex items-center gap-2">
                            <a href={`https://ipfs.io/ipfs/${order.shippingProof.cid}`} target="_blank" rel="noreferrer" className="text-xs text-primary underline flex items-center gap-1"><ExternalLink className="w-4 h-4" /> View</a>
                            <Button variant="outline" size="sm" onClick={() => copyToClipboard(order.shippingProof.cid)}><CopyIcon className="w-4 h-4" /></Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No documents uploaded</p>
                      )}

                      <div className="pt-2">
                        <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} />
                        <Button variant="outline" onClick={() => fileRef.current?.click()} className="w-full">Upload Document</Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Chat/Notes */}
            <div className="mt-2 p-3 rounded-lg bg-muted/10 border border-border">
              <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowChat(!showChat)}>
                <h4 className="font-semibold">Chat & Notes</h4>
                {showChat ? <ChevronUp /> : <ChevronDown />}
              </div>

              {showChat && (
                <div className="mt-3 space-y-2">
                  <p className="text-sm text-muted-foreground">No chat history available. Use the Message button to start a conversation.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </GlassCard>
    </DashboardLayout>
  )
}
