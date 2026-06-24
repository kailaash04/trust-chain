"use client"

import { GlassCard } from "@/components/GlassCard"
import { TrendingUp, Users, Check, FileCheck, AlertCircle, ShoppingCart, Package, DollarSign, Shield } from "lucide-react"
import { useEffect, useState } from "react"
import { getAdminStats } from "@/services/adminStats.service"
import { getAdminUsers } from "@/services/adminUsers.service"
// import { getAdminOverview } from "@/services/adminOverview.service"

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])

  useEffect(() => {
    getAdminStats().then(setStats).catch(console.error)
    getAdminUsers().then((res) => setUsers(res.users)).catch(console.error)
    // getAdminOverview().then(setOverview).catch(console.error)
  }, [])

  const totalUsers = stats?.users?.total ?? users.length
  const verifiedUsers = stats?.kyc?.approved ?? 0
  const pendingKYC = stats?.kyc?.pending ?? 0
  const flaggedUsers = stats?.kyc?.rejected ?? 0

  // Add missing stats with fallback to 0
  const totalProducts = stats?.products?.total ?? 0
  const totalOrders = stats?.orders?.total ?? 0
  const totalTransactions = stats?.transactions?.total ?? 0
  const totalEscrowed = stats?.escrow?.total ?? 0

  // Example static and computed data (no new API calls)
  const platformUptime = "99.98%";
  const supportTickets = 2; // Example static value
  const avgKycApprovalRate = totalUsers > 0 ? `${Math.round((verifiedUsers / totalUsers) * 100)}%` : "0%";
  const activeUsers = Math.max(totalUsers - flaggedUsers, 0);

  return (
    <div className="min-h-screen bg-background p-6 md:p-8 flex flex-col">
      <div className="max-w-7xl mx-auto w-full space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Overview</h1>
          <p className="text-muted-foreground">Quick stats for the platform</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(30,215,96,0.25)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Platform Uptime</p>
                <h3 className="text-3xl font-extrabold text-green-400 drop-shadow-lg">{platformUptime}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center shadow-lg">
                <Shield className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Last 30 days</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(236,72,153,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Support Tickets</p>
                <h3 className="text-3xl font-extrabold text-pink-400 drop-shadow-lg">{supportTickets}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center shadow-lg">
                <AlertCircle className="w-5 h-5 text-pink-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Open tickets</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(34,211,238,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Active Users</p>
                <h3 className="text-3xl font-extrabold text-cyan-400 drop-shadow-lg">{activeUsers}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center shadow-lg">
                <Users className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Not flagged</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(99,102,241,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">KYC Approval Rate</p>
                <h3 className="text-3xl font-extrabold text-indigo-400 drop-shadow-lg">{avgKycApprovalRate}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center shadow-lg">
                <Check className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Verified / Total</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(59,130,246,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Total Products</p>
                <h3 className="text-3xl font-extrabold text-blue-400 drop-shadow-lg">{totalProducts}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center shadow-lg">
                <Package className="w-5 h-5 text-blue-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Active listings</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(34,197,94,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Total Orders</p>
                <h3 className="text-3xl font-extrabold text-green-400 drop-shadow-lg">{totalOrders}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center shadow-lg">
                <ShoppingCart className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Placed by users</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(168,85,247,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Total Transactions</p>
                <h3 className="text-3xl font-extrabold text-purple-400 drop-shadow-lg">{totalTransactions}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center shadow-lg">
                <DollarSign className="w-5 h-5 text-purple-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Completed payments</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(251,146,60,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Total Escrowed</p>
                <h3 className="text-3xl font-extrabold text-orange-400 drop-shadow-lg">₹{totalEscrowed}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center shadow-lg">
                <Shield className="w-5 h-5 text-orange-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Funds held in escrow</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(30,215,96,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Total Users</p>
                <h3 className="text-3xl font-extrabold text-primary drop-shadow-lg">{totalUsers}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center shadow-lg">
                <Users className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-white/60">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="text-primary">+8</span>
              <span>this month</span>
            </div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(30,215,96,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Verified Users</p>
                <h3 className="text-3xl font-extrabold text-primary drop-shadow-lg">{verifiedUsers}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center shadow-lg">
                <Check className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="text-sm text-white/60">
              {totalUsers === 0 ? "0% verification rate" : `${Math.round((verifiedUsers / totalUsers) * 100)}% verification rate`}
            </div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(253,224,71,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Pending KYC</p>
                <h3 className="text-3xl font-extrabold text-yellow-400 drop-shadow-lg">{pendingKYC}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center shadow-lg">
                <FileCheck className="w-5 h-5 text-yellow-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Requires review</div>
          </GlassCard>
          <GlassCard className="transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_32px_0_rgba(239,68,68,0.18)] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-white/70 mb-1">Flagged Accounts</p>
                <h3 className="text-3xl font-extrabold text-red-400 drop-shadow-lg">{flaggedUsers}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center shadow-lg">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
            </div>
            <div className="text-sm text-white/60">Needs attention</div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
