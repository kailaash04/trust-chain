"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { GlassCard } from "@/components/GlassCard"
import { DashboardLayout } from "@/components/DashboardLayout"
import { useAuth } from "@/context/AuthContext"
import { Badge } from "@/components/ui/badge"
import { EscrowTimeline } from "@/components/EscrowTimeline"
import { Lock, Wallet, CheckCircle, Clock, Shield } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  getMyEscrowTransactions,
  EscrowTransaction,
} from "@/services/escrow.service"

export default function EscrowPage() {
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()

  const [transactions, setTransactions] = useState<EscrowTransaction[]>([])
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated) {
      router.replace("/login")
      return
    }

    getMyEscrowTransactions()
      .then((res) => {
        // If API returns { summary, transactions }, extract transactions
        if (res && Array.isArray(res.transactions)) {
          setTransactions(res.transactions)
        } else if (Array.isArray(res)) {
          setTransactions(res)
        } else {
          setTransactions([])
        }
      })
      .finally(() => setPageLoading(false))
  }, [loading, isAuthenticated, router])

  if (loading || pageLoading || !user) return null

  /* ---------------- DERIVED DATA ---------------- */

  const activeEscrow = transactions.filter(
  (t) => ["INITIATED", "LOCKED", "VERIFIED"].includes(t.escrow.status)
)

  const totalLocked = activeEscrow.reduce(
  (sum, t) => sum + (t.escrow.amountHeld ?? 0),
  0
)

  const initiated = activeEscrow.filter(
    (t) => t.escrow.status === "INITIATED"
  ).length

  const locked = activeEscrow.filter(
    (t) => t.escrow.status === "LOCKED"
  ).length

  const getEscrowStatusColor = (status: string) => {
    switch (status) {
      case "RELEASED":
        return "bg-primary/10 text-primary border-primary/20"
      case "LOCKED":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "INITIATED":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })

  const mapEscrowStatus = (status: string) => {
    switch (status) {
      case "INITIATED":
        return "initiated"
      case "LOCKED":
        return "locked"
      case "VERIFIED":
        return "in-transit"
      case "RELEASED":
        return "released"
      default:
        return "initiated"
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Escrow Payments
          </h1>
          <p className="text-muted-foreground">
            Track secured payments and escrow status
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="glow-green">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Total Locked
                </p>
                <h3 className="text-3xl font-bold">
                  ₹{(totalLocked / 1000).toFixed(0)}K
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-primary" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {activeEscrow.length} transactions in escrow
            </p>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Initiated
                </p>
                <h3 className="text-3xl font-bold">{initiated}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Awaiting confirmation
            </p>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Locked
                </p>
                <h3 className="text-3xl font-bold">{locked}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                <Lock className="w-6 h-6 text-yellow-500" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              In secure escrow
            </p>
          </GlassCard>
        </div>

    
        {/* Transactions */}
<div className="space-y-6">
  {transactions.length > 0 ? (
    transactions.map((tx) => (
      <GlassCard key={tx._id}>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-xl font-bold">{tx.orderId}</h3>

                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs capitalize",
                    getEscrowStatusColor(tx.escrow.status)
                  )}
                >
                  {tx.escrow.status.toLowerCase()}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">
                    Counterparty:{" "}
                  </span>
                  <span className="font-medium">
                    {user.role === "buyer"
                      ? tx.vendorId?.name || "Unknown"
                      : tx.buyerId?.name || "Unknown"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground">Date: </span>
                  <span className="font-medium">
                    {formatDate(tx.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-1">
                Amount
              </p>
              <p className="text-2xl font-bold text-primary">
                ₹
                {(tx.escrow.amountHeld ?? tx.amount ?? 0).toLocaleString(
                  "en-IN"
                )}
              </p>
            </div>
          </div>

          {/* ✅ SINGLE VISUAL TIMELINE (THIS IS THE KEY) */}
          <div className="pt-6 border-t border-border">
            <EscrowTimeline
              status={mapEscrowStatus(tx.escrow.status)}
            />
          </div>

          {/* Footer */}
          <div className="pt-6 border-t border-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>
                Secured by Razorpay Escrow • Blockchain verified
              </span>
            </div>
          </div>
        </div>
      </GlassCard>
    ))
  ) : (
    <GlassCard>
      <div className="text-center py-12">
        <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">
          No Escrow Transactions
        </h3>
        <p className="text-muted-foreground">
          Your escrow activity will appear here
        </p>
      </div>
    </GlassCard>
  )}
</div>

       

      </div>
    </DashboardLayout>
  )
}
