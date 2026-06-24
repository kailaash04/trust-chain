"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { GlassCard } from "@/components/GlassCard"
import { TrustScoreRing } from "@/components/TrustScoreRing"
import { DashboardLayout } from "@/components/DashboardLayout"
import { useAuth } from "@/context/AuthContext"
import { useMode } from "@/context/ModeContext"
import {
  ArrowUpRight,
  Lock,
  CheckCircle,
  Clock,
  ShoppingBag,
  Package,
} from "lucide-react"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"

import { getDashboardSummary } from "@/services/dashboard.service"
import { getUserEvents } from "@/services/profile.service"
import { getUserTrust } from "@/services/trust.service"
import { getBuyerOrders, getVendorOrders } from "@/services/order.service"
import { getMyEscrowTransactions } from "@/services/escrow.service"
import { getBuyerAnalytics, getVendorAnalytics } from "@/services/analytics.service"
export default function DashboardPage() {

  const { user, isAuthenticated, loading } = useAuth()
  const { currentMode } = useMode()
  const router = useRouter()

  const [summary, setSummary] = useState<any>(null)
  const [events, setEvents] = useState<any[]>([])
  const [trust, setTrust] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [escrowSummary, setEscrowSummary] = useState<any>(null)
  const [analytics, setAnalytics] = useState<any>(null)
  // ----------------------------
  // LOAD DASHBOARD DATA
  // ----------------------------
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login")
      return
    }

    if (isAuthenticated) {
      loadData()
    }
  }, [loading, isAuthenticated, currentMode])
  useEffect(() => {
    const refreshDashboard = () => {
      loadData()
    }

    window.addEventListener("refresh-dashboard", refreshDashboard)

    return () => {
      window.removeEventListener("refresh-dashboard", refreshDashboard)
    }
  }, [currentMode, user])

  const loadData = async () => {
    if (!user) return   // 👈 ADD THIS SAFETY

    const dashboard = await getDashboardSummary()

    if (!currentMode) return   // safety guard

    const activity = await getUserEvents(currentMode)

    const trustData = await getUserTrust(user.id)

    const orderData =
      currentMode === "buyer"
        ? await getBuyerOrders()
        : await getVendorOrders()

    const escrowData = await getMyEscrowTransactions()

    const analyticsData =
      currentMode === "buyer"
        ? await getBuyerAnalytics()
        : await getVendorAnalytics()

    setSummary(dashboard)
    setEvents(activity)
    setTrust(trustData)
    setOrders(orderData)
    setEscrowSummary(escrowData.summary)
    setAnalytics(analyticsData)
  }



  if (loading || !user || !summary || !trust || !analytics) return null


  // ----------------------------
  // HELPERS
  // ----------------------------
  const getActivityIcon = (type: string) => {
    switch (type) {
      case "order":
        return Package

      case "payment":
        return CheckCircle

      case "escrow":
        return Lock

      case "dispute":
        return Clock

      case "role":
        return ArrowUpRight

      case "profile":
        return CheckCircle

      default:
        return Clock
    }
  }

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  const totalOrders = orders.length

  const completedOrders = orders.filter(
    (o) => o.status === "DELIVERED"
  ).length

  const failedOrders = totalOrders - completedOrders

  const pieData = [
    { name: "Delivered", value: completedOrders },
    { name: "Failed/Cancelled", value: failedOrders },
  ]

  const PIE_COLORS = ["#1ED760", "#ef4444"]

  const escrowAmount = escrowSummary?.totalLocked || 0

  // =====================================================
  // BUYER DASHBOARD
  // =====================================================
  if (currentMode === "buyer") {
    return (
      <DashboardLayout>
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Buyer Dashboard
            </h1>
            <p className="text-muted-foreground">
              Track your purchases and orders
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <GlassCard className="glow-green flex items-center justify-center">
              <TrustScoreRing
                score={trust.buyerTrustScore}
                size="md"
              />
            </GlassCard>

            <GlassCard>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                  <h3 className="text-3xl font-bold">
                    {totalOrders}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-primary" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                Total orders placed
              </div>
            </GlassCard>

            <GlassCard>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">In Escrow</p>
                  <h3 className="text-3xl font-bold">
                    ₹{escrowAmount}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-primary" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                Amount locked in escrow
              </div>
            </GlassCard>

            <GlassCard>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Completed</p>
                  <h3 className="text-3xl font-bold">
                    {completedOrders}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-primary" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <ArrowUpRight className="w-4 h-4 text-primary" />
                <span className="text-primary">Completed successfully</span>
              </div>
            </GlassCard>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <h3 className="text-lg font-semibold mb-6">
                Buyer TrustScore Trend
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics?.history?.map((h: any) => ({
                  date: h.date,
                  score: h.score,
                })) || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={true} />
                  <XAxis
                    dataKey="date"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    domain={[60, 100]}
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '8px' }}
                    itemStyle={{ color: '#1ED760' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#1ED760"
                    strokeWidth={4}
                    dot={{ r: 6, fill: '#1ED760', strokeWidth: 0 }}
                    activeDot={{ r: 8, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>

            <GlassCard>
              <h3 className="text-lg font-semibold mb-6">
                Order Success Rate
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </GlassCard>
          </div>

          {/* Recent Activity */}
          {/* Recent Activity */}
          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">Recent Activity</h3>
            <div className="space-y-4">
              {events.slice(0, 5).map((e) => {
                const Icon = getActivityIcon(e.type)
                return (
                  <div key={e._id} className="flex gap-4 border-b pb-4 last:border-0">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{e.title}</h4>
                      <p className="text-sm text-muted-foreground">{e.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(e.createdAt)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </GlassCard>

        </div>
      </DashboardLayout>
    )
  }

  // =====================================================
  // VENDOR DASHBOARD (SAME DATA, DIFFERENT LABELS)
  // =====================================================
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Vendor Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage your sales and fulfillment
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <GlassCard className="glow-green flex items-center justify-center">
            <TrustScoreRing
              score={currentMode === "vendor" ? trust.vendorTrustScore : trust.buyerTrustScore}
              size="md"
            />
          </GlassCard>

          <GlassCard>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                <h3 className="text-3xl font-bold">
                  {totalOrders}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              Total orders placed
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">In Escrow</p>
                <h3 className="text-3xl font-bold">
                  ₹{escrowAmount}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Lock className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              Amount locked in escrow
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completed</p>
                <h3 className="text-3xl font-bold">
                  {completedOrders}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ArrowUpRight className="w-4 h-4 text-primary" />
              <span className="text-primary">Completed successfully</span>
            </div>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">
              Vendor TrustScore Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics?.history?.map((h: any) => ({
                date: h.date,
                score: h.score,
              })) || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={true} />
                <XAxis
                  dataKey="date"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[60, 100]}
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '8px' }}
                  itemStyle={{ color: '#1ED760' }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#1ED760"
                  strokeWidth={4}
                  dot={{ r: 6, fill: '#1ED760', strokeWidth: 0 }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>

          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">
              Delivery Success Rate
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Recent Activity */}
        <GlassCard>
          <h3 className="text-lg font-semibold mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {events.slice(0, 5).map((e) => {
              const Icon = getActivityIcon(e.type)
              return (
                <div key={e._id} className="flex gap-4 border-b pb-4 last:border-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold">{e.title}</h4>
                    <p className="text-sm text-muted-foreground">{e.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(e.createdAt)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>

      </div>
    </DashboardLayout>
  )
}
