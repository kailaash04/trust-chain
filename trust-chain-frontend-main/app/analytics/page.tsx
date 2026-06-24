"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { GlassCard } from "@/components/GlassCard"
import { TrustScoreRing } from "@/components/TrustScoreRing"
import { DashboardLayout } from "@/components/DashboardLayout"
import { useAuth } from "@/context/AuthContext"
import { TrendingUp, Clock, AlertTriangle, MessageSquare, FileCheck } from "lucide-react"
import { mockTrustScoreBreakdown, mockTrustScoreHistory } from "@/data/mockData"
// import { getUserTrust } from "@/services/trust.service"
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts"
import { getUserTrust } from "@/services/trust.service"

export default function AnalyticsPage() {
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()
  const [trustScore, setTrustScore] = useState<number | null>(null)

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login")
    }
    if (user && isAuthenticated) {
      getUserTrust(user.id).then(res => setTrustScore(res?.overallTrustScore ?? 0))
    }
  }, [loading, isAuthenticated, router, user])

  if (loading || !user || trustScore === null) return null

  const radarData = [
    { metric: "Delivery", value: mockTrustScoreBreakdown.deliveryReliability },
    { metric: "Payment", value: mockTrustScoreBreakdown.paymentPunctuality },
    { metric: "Disputes", value: mockTrustScoreBreakdown.disputeImpact },
    { metric: "Communication", value: mockTrustScoreBreakdown.communicationQuality },
    { metric: "Documentation", value: mockTrustScoreBreakdown.documentationAccuracy },
  ]

  const breakdownData = [
    {
      category: "Delivery Reliability",
      score: mockTrustScoreBreakdown.deliveryReliability,
      icon: TrendingUp,
      description: "On-time delivery and fulfillment accuracy",
    },
    {
      category: "Payment Punctuality",
      score: mockTrustScoreBreakdown.paymentPunctuality,
      icon: Clock,
      description: "Timely payments and financial reliability",
    },
    {
      category: "Dispute Impact",
      score: mockTrustScoreBreakdown.disputeImpact,
      icon: AlertTriangle,
      description: "Minimal disputes and quick resolution",
    },
    {
      category: "Communication Quality",
      score: mockTrustScoreBreakdown.communicationQuality,
      icon: MessageSquare,
      description: "Clear and responsive communication",
    },
    {
      category: "Documentation Accuracy",
      score: mockTrustScoreBreakdown.documentationAccuracy,
      icon: FileCheck,
      description: "Complete and accurate documentation",
    },
  ]

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-primary"
    if (score >= 70) return "text-yellow-500"
    return "text-orange-500"
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">TrustScore Analytics</h1>
          <p className="text-muted-foreground">Comprehensive breakdown of your trust metrics</p>
        </div>

        {/* TrustScore Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="glow-green flex flex-col items-center justify-center py-8">
            <TrustScoreRing score={trustScore} size="lg" />
            <p className="text-sm text-muted-foreground mt-4 text-center">
              Your overall trust rating based on 5 key metrics
            </p>
          </GlassCard>

          <GlassCard className="lg:col-span-2">
            <h3 className="text-lg font-semibold mb-6">TrustScore History</h3>
            <ResponsiveContainer width="100%" height={200}>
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
                  dot={{ fill: "#1ED760", r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Radar Chart */}
        <GlassCard>
          <h3 className="text-lg font-semibold mb-6">Performance Metrics Overview</h3>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="metric" stroke="#9FBDB0" style={{ fontSize: "14px" }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#9FBDB0" style={{ fontSize: "12px" }} />
              <Radar
                name="TrustScore"
                dataKey="value"
                stroke="#1ED760"
                fill="#1ED760"
                fillOpacity={0.3}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(20, 30, 25, 0.9)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  color: "#EAFBF3",
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Breakdown Scores */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {breakdownData.map((item, index) => {
            const Icon = item.icon
            return (
              <GlassCard key={index}>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold">{item.category}</h3>
                      <span className={`text-2xl font-bold ${getScoreColor(item.score)}`}>{item.score}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                </div>
              </GlassCard>
            )
          })}
        </div>

        {/* TrustScore Bar Chart */}
        <GlassCard>
          <h3 className="text-lg font-semibold mb-6">Metric Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={radarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="metric" stroke="#9FBDB0" style={{ fontSize: "12px" }} />
              <YAxis stroke="#9FBDB0" style={{ fontSize: "12px" }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(20, 30, 25, 0.9)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  color: "#EAFBF3",
                }}
              />
              <Bar dataKey="value" fill="#1ED760" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Explanation */}
        <GlassCard className="bg-primary/5 border-primary/20">
          <h3 className="text-lg font-semibold mb-4">Understanding Your TrustScore</h3>
          <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>
              Your TrustScore is calculated using machine learning algorithms that analyze multiple factors from your
              transaction history, delivery performance, and business interactions.
            </p>
            <p>
              The score ranges from 0-100, with higher scores indicating greater reliability and trustworthiness in
              supply chain operations. This score is visible to potential partners and affects your transaction
              opportunities.
            </p>
            <p>
              All calculations are transparent and verified on the blockchain, ensuring fairness and preventing
              manipulation. You can improve your score by maintaining consistent performance across all metrics.
            </p>
          </div>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}