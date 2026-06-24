"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { GlassCard } from "@/components/GlassCard"
import { DashboardLayout } from "@/components/DashboardLayout"
import { useAuth } from "@/context/AuthContext"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { EscrowTimeline } from "@/components/EscrowTimeline"
import { VerifiedBadge } from "@/components/VerifiedBadge"
import {
  ArrowUpRight,
  ArrowDownLeft,
  Truck,
  Eye,
  Shield,
  FileText,
  Copy,
} from "lucide-react"
import { cn } from "@/lib/utils"

import { getMyTransactions } from "@/services/transaction.service"
import type { Transaction } from "@/services/transaction.service"

export default function TransactionsPage() {
  const { isAuthenticated, loading, user } = useAuth()
  const router = useRouter()

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null)
  const [copiedHash, setCopiedHash] = useState<string | null>(null)

  /* ---------- AUTH ---------- */

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login")
    }
  }, [loading, isAuthenticated, router])

  /* ---------- FETCH ---------- */

  useEffect(() => {
    if (!isAuthenticated) return

    const load = async () => {
      const data = await getMyTransactions()
      setTransactions(data)
    }

    load()
  }, [isAuthenticated])

  if (loading) return null

  /* ---------- MAPPERS ---------- */

  const mapStatus = (status: string) => {
    switch (status) {
      case "PAID":
        return "in-escrow"
      case "SHIPPED":
      case "DELIVERED":
        return "in-transit"
      case "RELEASED":
        return "completed"
      default:
        return "pending"
    }
  }

  const mapEscrowStatus = (
    status: "INITIATED" | "LOCKED" | "VERIFIED" | "RELEASED"
  ) => {
    switch (status) {
      case "INITIATED":
        return "initiated"
      case "LOCKED":
        return "locked"
      case "VERIFIED":
        return "in-transit"
      case "RELEASED":
        return "released"
    }
  }

  const getIcon = (status: string) => {
    if (status === "RELEASED") return ArrowDownLeft
    if (["PAID", "SHIPPED", "DELIVERED"].includes(status)) return Truck
    return ArrowUpRight
  }

  const getCounterparty = (tx: Transaction) =>
    tx.buyerId._id === user?.id
      ? tx.vendorId.name
      : tx.buyerId.name

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-primary/10 text-primary border-primary/20"
      case "in-escrow":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "in-transit":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  const truncate = (val?: string) =>
    val ? `${val.slice(0, 10)}...${val.slice(-8)}` : "Pending"

  const copy = (v: string, key: string) => {
    navigator.clipboard.writeText(v)
    setCopiedHash(key)
    setTimeout(() => setCopiedHash(null), 1500)
  }

  /* ---------- UI ---------- */

  return (
    <DashboardLayout>
      <div className="space-y-8">

        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Transactions
          </h1>
          <p className="text-muted-foreground">
            View and manage all your supply chain transactions
          </p>
        </div>

        <GlassCard>
          <div className="space-y-4">

            {transactions.map((tx) => {
              const Icon = getIcon(tx.status)

              return (
                <div
                  key={tx._id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border last:border-0 last:pb-0"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{tx.orderId}</h3>
                        <VerifiedBadge verified />
                      </div>

                      <p className="text-sm text-muted-foreground mb-2">
  {tx.productId?.name || "Order transaction"}
</p>

                      <div className="text-xs text-muted-foreground flex gap-3">
                        <span>{getCounterparty(tx)}</span>
                        <span>•</span>
                        <span>{formatDate(tx.updatedAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold text-lg">
                        ₹{tx.amount.toLocaleString("en-IN")}
                      </div>

                      <Badge
                        variant="outline"
                        className={cn(
                          "capitalize text-xs",
                          getStatusColor(mapStatus(tx.status))
                        )}
                      >
                        {mapStatus(tx.status)}
                      </Badge>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedTransaction(tx)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Button>
                  </div>
                </div>
              )
            })}

          </div>
        </GlassCard>
      </div>

      {/* ---------- MODAL ---------- */}

      <Dialog
        open={!!selectedTransaction}
        onOpenChange={() => setSelectedTransaction(null)}
      >
        <DialogContent className="glass max-w-[80vw] md:max-w-[70vw] lg:max-w-[50vw] xl:max-w-[40vw] max-h-[80vh] sm:max-h-[70vh] md:max-h-[60vh] lg:max-h-[50vh] overflow-y-auto p-3 sm:p-4 md:p-6">

          {selectedTransaction && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Transaction Details
                  <VerifiedBadge verified showText />
                </DialogTitle>
                <DialogDescription>
                  Complete information about this transaction
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-4">

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Transaction ID
                    </p>
                    <p className="font-semibold">
                      {selectedTransaction.orderId}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Amount
                    </p>
                    <p className="font-semibold text-primary">
                      ₹{selectedTransaction.amount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Status
                    </p>
                    <Badge
                      variant="outline"
                      className={cn(
                        "capitalize text-xs",
                        getStatusColor(
                          mapStatus(selectedTransaction.status)
                        )
                      )}
                    >
                      {mapStatus(selectedTransaction.status)}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Date
                    </p>
                    <p className="font-semibold">
                      {formatDate(selectedTransaction.updatedAt)}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground mb-1">
                      Counterparty
                    </p>
                    <p className="font-semibold">
                      {getCounterparty(selectedTransaction)}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground mb-1">
                      Description
                    </p>
                    <p className="font-semibold">
  {selectedTransaction.productId?.name || "Order transaction"}
</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Escrow Status
                  </p>

                  <EscrowTimeline
                    status={mapEscrowStatus(
                      selectedTransaction.escrow.status
                    )}
                  />
                </div>

                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
  <div className="flex items-center gap-2 mb-3">
    <Shield className="w-5 h-5 text-primary" />
    <h4 className="font-semibold">
      Blockchain Verified
    </h4>
  </div>

  {selectedTransaction.deliveryProofTxHash ? (
    <div className="space-y-2">
      <code className="text-xs bg-background/50 px-2 py-1 rounded block">
        {truncate(selectedTransaction.deliveryProofTxHash)}
      </code>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            copy(
              selectedTransaction.deliveryProofTxHash!,
              "hash"
            )
          }
        >
          Copy
        </Button>

        <a
          href={`https://sepolia.etherscan.io/tx/${selectedTransaction.deliveryProofTxHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-primary underline mt-2 sm:mt-0"
        >
          View on Blockchain
        </a>
      </div>
    </div>
  ) : (
    <p className="text-sm text-muted-foreground">
      Pending blockchain confirmation
    </p>
  )}
</div>

                <div className="p-4 rounded-lg bg-muted/30 border border-border">
  <div className="flex items-center gap-2 mb-3">
    <FileText className="w-5 h-5 text-primary" />
    <h4 className="font-semibold">
      Document Storage
    </h4>
  </div>

  {selectedTransaction.shippingProof?.cid ? (
    <div className="space-y-2">
      <code className="text-xs bg-background/50 px-2 py-1 rounded block">
        {truncate(selectedTransaction.shippingProof.cid)}
      </code>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            copy(
              selectedTransaction.shippingProof!.cid!,
              "cid"
            )
          }
        >
          Copy
        </Button>

        <a
          href={`https://ipfs.io/ipfs/${selectedTransaction.shippingProof.cid}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-primary underline mt-2 sm:mt-0"
        >
          View on IPFS
        </a>
      </div>
    </div>
  ) : (
    <p className="text-sm text-muted-foreground">
      No document uploaded
    </p>
  )}
</div>

              </div>
            </>
          )}

        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
