"use client"

import { GlassCard } from "@/components/GlassCard"
import {
  ShieldAlert,
  CheckCircle,
  Clock,
  XCircle,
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
} from "recharts"

/* ================= MOCK TABLE DATA ================= */

const fraudData = [
  {
    id: "ORD-697292f57e9f01f266c45e44",
    buyer: "Thiruvallur Spice Traders",
    vendor: "Eastern Transport Services",
    risk: 0.92,
    result: "Buyer Fraud",
    evidence: "Verified",
    action: "Auto Release",
  },
  
  {
    id: "ORD-69711847c67e92ae5b4391e9",
    buyer: "Sharma Industries Ltd.",
    vendor: "Kumar Supplies Pvt. Ltd.",
    risk: 0.85,
    result: "Vendor Fraud",
    evidence: "Under Review",
    action: "Refund",
  },
  {
    id: "ORD-69712092acf7d7ec7f760eef",
    buyer: "Green Valley Logistics",
    vendor: "Metro Manufacturing Co.",
    risk: 0.60,
    result: "Suspicious",
    evidence: "Inconsistent",
    action: "Hold",
  },
]

/* ================= AUTO CONSISTENT SUMMARY ================= */

// High risk = risk >= 0.6
const highRiskCount = fraudData.filter(d => d.risk >= 0.6).length

// Active disputes = anything not Genuine
const activeDisputes = fraudData.filter(d => d.result !== "Genuine").length

const summary = [
  { label: "Total Transactions Today", value: 128 },
  { label: "High Risk Transactions", value: highRiskCount },
  { label: "Active Disputes", value: activeDisputes },
  { label: "Fraud Alerts", value: highRiskCount },
]

/* ================= MOCK GRAPH DATA ================= */

// Risk trend over time
const riskTrend = [
  { time: "10 AM", risk: 0.2 },
  { time: "11 AM", risk: 0.4 },
  { time: "12 PM", risk: 0.6 },
  { time: "1 PM", risk: 0.85 },
  { time: "2 PM", risk: 0.7 },
  { time: "3 PM", risk: 0.9 },
]

// Fraud frequency per day
const fraudFrequency = [
  { day: "Mon", count: 3 },
  { day: "Tue", count: 6 },
  { day: "Wed", count: 4 },
  { day: "Thu", count: 9 },
  { day: "Fri", count: 7 },
]

/* ================= HELPERS ================= */

const evidenceIcon = (status: string) => {
  if (status === "Verified")
    return <CheckCircle className="w-4 h-4 text-green-400" />

  if (status === "Under Review")
    return <Clock className="w-4 h-4 text-yellow-400" />

  return <XCircle className="w-4 h-4 text-red-400" />
}

/* ================= PAGE ================= */

export default function FraudDashboardPage() {
  return (
    <div className="space-y-8">

      {/* ===== HEADER ===== */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Fraud Monitoring Dashboard
        </h1>
        <p className="text-muted-foreground">
          Real-time fraud risk and dispute analysis
        </p>
      </div>

      {/* ===== SUMMARY CARDS ===== */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summary.map((item) => (
          <GlassCard key={item.label}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  {item.label}
                </p>
                <h3 className="text-3xl font-bold">
                  {item.value}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-primary" />
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* ===== GRAPHS ===== */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <GlassCard>
          <h3 className="text-lg font-semibold mb-6">
            Fraud Risk Trend
          </h3>

          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={riskTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={[0, 1]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="risk"
                stroke="#1ED760"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <h3 className="text-lg font-semibold mb-6">
            Fraud Frequency Over Time
          </h3>

          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={fraudFrequency}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#1ED760" />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

      </div>

      {/* ===== TABLE ===== */}

      <GlassCard>
        <h3 className="text-lg font-semibold mb-6">
          Transaction Risk Analysis
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">

            <thead>
              <tr className="text-muted-foreground border-b">
                <th className="py-3 text-left">Txn ID</th>
                <th className="py-3 text-left">Buyer</th>
                <th className="py-3 text-left">Vendor</th>
                <th className="py-3 text-left">Risk Score</th>
                <th className="py-3 text-left">Fraud Classification</th>
                <th className="py-3 text-left">Evidence</th>
                <th className="py-3 text-left">Action</th>
              </tr>
            </thead>

            <tbody>
              {fraudData.map((row) => (
                <tr
                  key={row.id}
                  className="border-b last:border-0 hover:bg-muted/40 transition"
                >
                  <td className="py-3 font-mono">{row.id}</td>
                  <td className="py-3">{row.buyer}</td>
                  <td className="py-3">{row.vendor}</td>
                  <td className="py-3 font-semibold">
                    {(row.risk * 100).toFixed(0)}%
                  </td>
                  <td className="py-3">{row.result}</td>
                  <td className="py-3 flex items-center gap-2">
                    {evidenceIcon(row.evidence)}
                    {row.evidence}
                  </td>
                  <td className="py-3 font-medium text-primary">
                    {row.action}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </GlassCard>

    </div>
  )
}
