"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { TrustScoreRing } from "@/components/TrustScoreRing"
import { useAuth } from "@/context/AuthContext"
import { mockVendorSalesAnalytics, mockTrustScoreHistory } from "@/data/mockData"
import { getUserTrust } from "@/services/trust.service"
import { TrendingUp, DollarSign, ShoppingBag, Clock, CheckCircle, AlertTriangle, XCircle } from "lucide-react"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function VendorAnalyticsPage() {
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()
  const [vendorTrustScore, setVendorTrustScore] = useState<number | null>(null)

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated) {
      router.replace("/login")
      return
    }
    if (user?.activeRole !== "vendor") {
      router.replace("/dashboard")
      return
    }
    if (user && isAuthenticated) {
      getUserTrust(user.id).then(res => setVendorTrustScore(res?.vendorTrustScore ?? 0))
    }
  }, [loading, isAuthenticated, user, router])

  if (loading || !user || vendorTrustScore === null) return null

  const {
    monthlySales,
    deliverySuccessRate,
    escrowReleaseStats,
    totalRevenue,
    totalOrders,
    averageOrderValue,
    pendingEscrow,
  } = mockVendorSalesAnalytics

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Sales Analytics</h1>
          <p className="text-muted-foreground">Track your vendor performance and growth</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <GlassCard className="glow-green">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                <h3 className="text-3xl font-bold">₹{(totalRevenue / 1000).toFixed(0)}K</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="text-primary">+18%</span>
              <span className="text-muted-foreground">from last month</span>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                <h3 className="text-3xl font-bold">{totalOrders}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              Avg: ₹{averageOrderValue.toLocaleString("en-IN")} per order
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending Escrow</p>
                <h3 className="text-3xl font-bold">₹{(pendingEscrow / 1000).toFixed(0)}K</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">Awaiting delivery confirmation</div>
          </GlassCard>

          <GlassCard className="flex items-center justify-center">
            <TrustScoreRing score={vendorTrustScore} size="md"  />
          </GlassCard>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">Monthly Sales Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="#9FBDB0" style={{ fontSize: "12px" }} />
                <YAxis stroke="#9FBDB0" style={{ fontSize: "12px" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(20, 30, 25, 0.9)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#EAFBF3",
                  }}
                  formatter={(value: number) => `₹${value.toLocaleString("en-IN")}`}
                />
                <Bar dataKey="sales" fill="#1ED760" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>

          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">Delivery Success Rate</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={deliverySuccessRate}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="#9FBDB0" style={{ fontSize: "12px" }} />
                <YAxis stroke="#9FBDB0" style={{ fontSize: "12px" }} domain={[85, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(20, 30, 25, 0.9)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#EAFBF3",
                  }}
                  formatter={(value: number) => `${value}%`}
                />
                <Line type="monotone" dataKey="rate" stroke="#1ED760" strokeWidth={3} dot={{ fill: "#1ED760", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Escrow Release Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">Escrow Release Statistics</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-green-400/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-400/20 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="font-semibold">On-Time Release</p>
                    <p className="text-sm text-muted-foreground">Released as scheduled</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-green-400">{escrowReleaseStats.onTime}%</div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-yellow-400/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-yellow-400/20 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Delayed Release</p>
                    <p className="text-sm text-muted-foreground">Minor delays in confirmation</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-yellow-400">{escrowReleaseStats.delayed}%</div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-red-400/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-400/20 flex items-center justify-center">
                    <XCircle className="w-5 h-5 text-red-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Disputed</p>
                    <p className="text-sm text-muted-foreground">Payments under dispute</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-red-400">{escrowReleaseStats.disputed}%</div>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">Vendor TrustScore History</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={mockTrustScoreHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="#9FBDB0" style={{ fontSize: "12px" }} />
                <YAxis stroke="#9FBDB0" style={{ fontSize: "12px" }} domain={[60, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(20, 30, 25, 0.9)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#EAFBF3",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#1ED760"
                  strokeWidth={3}
                  dot={{ fill: "#1ED760", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>
      </div>
    </DashboardLayout>
  )
}
