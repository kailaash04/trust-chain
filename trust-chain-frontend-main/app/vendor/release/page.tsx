"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/context/AuthContext"
import { cn } from "@/lib/utils"
import { Lock, CheckCircle, Wallet } from "lucide-react"

import {
  getMyEscrowTransactions,
  type EscrowTransaction,
} from "@/services/escrow.service"

/* -------------------------------- */

export default function VendorEscrowPage() {
  const { isAuthenticated, loading } = useAuth()
  const router = useRouter()

  const [transactions, setTransactions] = useState<EscrowTransaction[]>([])

  /* ---------- AUTH ---------- */

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login")
    }
  }, [loading, isAuthenticated])

  /* ---------- FETCH ---------- */

  useEffect(() => {
    if (!isAuthenticated) return

    const load = async () => {
      const res = await getMyEscrowTransactions()

setTransactions(res.transactions)
    }

    load()
  }, [isAuthenticated])

  if (loading) return null

  /* ---------- CALCULATIONS ---------- */

  const totalLocked = transactions.reduce(
    (sum, tx) =>
      tx.escrow.status !== "RELEASED"
        ? sum + (tx.escrow.amountHeld || 0)
        : sum,
    0
  )

  const totalReleased = transactions.reduce(
    (sum, tx) =>
      tx.escrow.status === "RELEASED"
        ? sum + (tx.escrow.amountHeld || 0)
        : sum,
    0
  )

  const formatDate = (d?: string) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "-"

  /* ---------- UI HELPERS ---------- */

  const getEscrowBadge = (status: string) => {
    switch (status) {
      case "RELEASED":
        return "bg-green-500/10 text-green-400 border-green-500/20"
      case "LOCKED":
      case "VERIFIED":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20"
      default:
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
    }
  }

  /* ---------- UI ---------- */

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* ================= HEADER ================= */}

        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Escrow & Payouts
          </h1>
          <p className="text-muted-foreground">
            Track locked funds and released payments
          </p>
        </div>

        {/* ================= SUMMARY ================= */}

        <div className="grid md:grid-cols-2 gap-6">

          <GlassCard className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Total Locked
              </p>
              <p className="text-2xl font-bold text-blue-400">
                ₹{totalLocked.toLocaleString("en-IN")}
              </p>
            </div>

            <Lock className="w-10 h-10 text-blue-400 opacity-80" />
          </GlassCard>

          <GlassCard className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Total Released
              </p>
              <p className="text-2xl font-bold text-green-400">
                ₹{totalReleased.toLocaleString("en-IN")}
              </p>
            </div>

            <Wallet className="w-10 h-10 text-green-400 opacity-80" />
          </GlassCard>

        </div>

        {/* ================= TRANSACTIONS ================= */}

        <GlassCard>
          <div className="space-y-4">

            {transactions.map((tx) => (
              <div
                key={tx._id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border last:border-0 last:pb-0"
              >
                <div className="flex-1">

                  <h3 className="font-semibold mb-1">
                    {tx.orderId}
                  </h3>

                  <p className="text-sm text-muted-foreground mb-2">
                    {tx.productId?.name || "Transaction"}
                  </p>

                  <div className="text-xs text-muted-foreground flex gap-3">
                    <span>Buyer: {tx.buyerId?.name || "Unknown"}</span>
                    <span>•</span>
                    <span>
                      {tx.escrow.status === "RELEASED"
                        ? `Released on ${formatDate(tx.escrow.releasedAt)}`
                        : "Funds locked in escrow"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">

                  <div className="text-right">
                    <div className="font-bold text-lg">
                      ₹{(tx.escrow.amountHeld || tx.amount).toLocaleString(
                        "en-IN"
                      )}
                    </div>

                    <Badge
                      variant="outline"
                      className={cn(
                        "capitalize text-xs",
                        getEscrowBadge(tx.escrow.status)
                      )}
                    >
                      {tx.escrow.status.toLowerCase()}
                    </Badge>
                  </div>

                  {tx.escrow.status === "RELEASED" && (
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  )}
                </div>
              </div>
            ))}

            {transactions.length === 0 && (
              <div className="text-center py-10 text-muted-foreground">
                No escrow transactions yet
              </div>
            )}
          </div>
        </GlassCard>

      </div>
    </DashboardLayout>
  )
}
