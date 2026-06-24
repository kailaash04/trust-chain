"use client"

import { GlassCard } from "@/components/GlassCard"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line } from "recharts"
import { useEffect, useState } from "react"
import { getPlatformSuccessRate } from "@/services/adminAnalytics.service"
import { getAdminStats } from "@/services/adminStats.service"

export default function AdminAnalyticsPage() {
  const [platformSuccess, setPlatformSuccess] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    getPlatformSuccessRate().then(setPlatformSuccess).catch(console.error)
    getAdminStats().then(setStats).catch(console.error)
  }, [])

  const verifiedUsers = stats?.kyc?.approved ?? 0
  const pendingKYC = stats?.kyc?.pending ?? 0
  const flaggedUsers = stats?.kyc?.rejected ?? 0
  const totalUsers = stats?.users?.total ?? 0
  const totalProducts = stats?.products?.total ?? 0
  const totalOrders = stats?.orders?.total ?? 0
  const totalTransactions = stats?.transactions?.total ?? 0
  const totalEscrowed = stats?.escrow?.total ?? 0

  const userStatusData = [
    { name: "Verified", value: verifiedUsers, color: "#1ED760" },
    { name: "Pending", value: pendingKYC, color: "#FCD34D" },
    { name: "Flagged", value: flaggedUsers, color: "#EF4444" },
  ];



  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Platform Analytics</h1>
          <p className="text-muted-foreground">Charts and platform performance</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">Platform Success Rate</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={platformSuccess}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="#9FBDB0" style={{ fontSize: "12px" }} />
                <YAxis stroke="#9FBDB0" style={{ fontSize: "12px" }} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: "rgba(20, 30, 25, 0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#EAFBF3" }} />
                <Bar dataKey="rate" fill="#1ED760" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
          <GlassCard>
            <h3 className="text-lg font-semibold mb-6">User Status Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={userStatusData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} outerRadius={80} fill="#8884d8" dataKey="value">
                  {userStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "rgba(20, 30, 25, 0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#EAFBF3" }} />
              </PieChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Overview Metrics Graphs (diff/actuals only) */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <GlassCard>
            <h3 className="text-lg font-semibold mb-4">Platform Uptime</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={[{ name: "Uptime", value: 99.98 }]}> 
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: "12px" }} />
                <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} domain={[99.8, 100]} />
                <Tooltip />
                <Bar dataKey="value" fill="#1ED760" radius={[8, 8, 8, 8]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
          <GlassCard>
            <h3 className="text-lg font-semibold mb-4">KYC Approval</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={userStatusData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} outerRadius={70} fill="#1ED760" dataKey="value">
                  {userStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </GlassCard>
          <GlassCard>
            <h3 className="text-lg font-semibold mb-4">Total Transactions</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={[{ name: "Transactions", value: totalTransactions }]}> 
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: "12px" }} />
                <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
                <Tooltip />
                <Bar dataKey="value" fill="#1ED760" radius={[8, 8, 8, 8]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
          <GlassCard>
            <h3 className="text-lg font-semibold mb-4">Orders</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={[{ name: "Orders", value: totalOrders }]}> 
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: "12px" }} />
                <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
                <Tooltip />
                <Bar dataKey="value" fill="#1ED760" radius={[8, 8, 8, 8]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
          <GlassCard>
            <h3 className="text-lg font-semibold mb-4">Escrowed Funds</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={[{ name: "Escrowed", value: totalEscrowed }]}> 
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: "12px" }} />
                <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
                <Tooltip />
                <Bar dataKey="value" fill="#1ED760" radius={[8, 8, 8, 8]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
          <GlassCard>
            <h3 className="text-lg font-semibold mb-4">Total Users</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={[{ name: "Users", value: totalUsers }]}> 
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: "12px" }} />
                <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
                <Tooltip />
                <Bar dataKey="value" fill="#1ED760" radius={[8, 8, 8, 8]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
