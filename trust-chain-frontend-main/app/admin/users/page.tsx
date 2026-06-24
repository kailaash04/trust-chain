"use client"

import { GlassCard } from "@/components/GlassCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrustScoreRing } from "@/components/TrustScoreRing"
import { Eye } from "lucide-react"
import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { getAdminUsers } from "@/services/adminUsers.service"
import { cn } from "@/lib/utils"

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const router = useRouter()

  useEffect(() => {
    getAdminUsers().then((res) => setUsers(res.users)).catch(console.error)
  }, [])

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [trustMin, setTrustMin] = useState<number>(0)
  const [trustMax, setTrustMax] = useState<number>(100)
  const [txMin, setTxMin] = useState<number | "">("")
  const [txMax, setTxMax] = useState<number | "">("")

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // status
      if (statusFilter !== "all") {
        const status = (u.kycStatus || "").toString().toLowerCase()
        if (status !== statusFilter) return false
      }

      // trust score
      const score = Number(u.overallTrustScore ?? 0)
      if (score < trustMin || score > trustMax) return false

      // transactions filter (min/max)
      const totalTransactions = (u.txCounts?.buyer || 0) + (u.txCounts?.vendor || 0)
      if (txMin !== "" && totalTransactions < Number(txMin)) return false
      if (txMax !== "" && totalTransactions > Number(txMax)) return false

      return true
    })
  }, [users, statusFilter, trustMin, trustMax, txMin, txMax])

  const resetFilters = () => {
    setStatusFilter("all")
    setTrustMin(0)
    setTrustMax(100)
    setTxMin("")
    setTxMax("")
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified":
        return "bg-primary/10 text-primary border-primary/20"
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "flagged":
        return "bg-destructive/10 text-destructive border-destructive/20"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">All Users</h1>
          <p className="text-muted-foreground">List of all users on the platform</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Status</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-card border border-border rounded px-3 py-2 text-sm">
                <option value="all">All</option>
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
                <option value="flagged">Flagged</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground block mb-1">Trust Score</label>
              <div className="flex items-center gap-2">
                <input type="number" min={0} max={100} value={trustMin} onChange={(e) => setTrustMin(Number(e.target.value || 0))} className="w-20 px-2 py-2 bg-card border border-border rounded text-sm" />
                <span className="text-sm text-muted-foreground">to</span>
                <input type="number" min={0} max={100} value={trustMax} onChange={(e) => setTrustMax(Number(e.target.value || 100))} className="w-20 px-2 py-2 bg-card border border-border rounded text-sm" />
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground block mb-1">Transactions</label>
              <div className="flex items-center gap-2">
                <input type="number" min={0} placeholder="min" value={txMin} onChange={(e) => setTxMin(e.target.value === "" ? "" : Number(e.target.value))} className="w-20 px-2 py-2 bg-card border border-border rounded text-sm" />
                <span className="text-sm text-muted-foreground">to</span>
                <input type="number" min={0} placeholder="max" value={txMax} onChange={(e) => setTxMax(e.target.value === "" ? "" : Number(e.target.value))} className="w-20 px-2 py-2 bg-card border border-border rounded text-sm" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm text-muted-foreground">Showing <span className="font-semibold text-foreground">{filteredUsers.length}</span> of {users.length}</div>
            <Button variant="outline" size="sm" onClick={resetFilters}>Reset</Button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u) => {
            const totalTransactions = (u.txCounts?.buyer || 0) + (u.txCounts?.vendor || 0)
            return (
              <GlassCard key={u._id} className="flex flex-col gap-4 p-6 h-full justify-between">
                <div className="flex items-center gap-4">
                  {/* Avatar or fallback */}
                  <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-xl font-bold text-primary uppercase">
                    {u.name?.[0] || "U"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold truncate">{u.name}</h4>
                      <Badge className={cn("text-xs capitalize", getStatusColor(u.kycStatus))} variant="outline">{u.kycStatus}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <TrustScoreRing score={u.overallTrustScore} size="sm" showLabel={false} />
                    <span className="text-xs text-muted-foreground">Trust Score</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{totalTransactions} transactions</div>
                </div>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => router.push(`/admin/users/${u._id}`)}>
                  <Eye className="w-4 h-4 mr-2" />View Details
                </Button>
              </GlassCard>
            )
          })}
        </div>
      </div>
    </div>
  )
}
