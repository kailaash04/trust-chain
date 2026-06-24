"use client"

import { cn } from "@/lib/utils"

interface TrustScoreRingProps {
  score?: number               // 👈 optional to handle async data
  size?: "sm" | "md" | "lg"
  showLabel?: boolean
  className?: string
}

export function TrustScoreRing({
  score = 0,                   // 👈 default value
  size = "md",
  showLabel = true,
  className,
}: TrustScoreRingProps) {

  const sizes = {
    sm: { width: 80, stroke: 6, text: "text-xl" },
    md: { width: 120, stroke: 8, text: "text-3xl" },
    lg: { width: 160, stroke: 10, text: "text-4xl" },
  }

  const { width, stroke, text } = sizes[size]

  // ---------------------------
  // SAFE SCORE HANDLING
  // ---------------------------
  const safeScore =
    typeof score === "number" && !isNaN(score)
      ? Math.min(Math.max(score, 0), 100) // clamp 0–100
      : 0

  const radius = (width - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (safeScore / 100) * circumference

  const getScoreColor = (value: number) => {
    if (value >= 80) return "#1ED760"
    if (value >= 60) return "#22C55E"
    return "#FCD34D"
  }

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <div className="relative" style={{ width, height: width }}>
        <svg
          className="transform -rotate-90"
          width={width}
          height={width}
        >
          {/* Background circle */}
          <circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={stroke}
            fill="none"
          />

          {/* Progress circle */}
          <circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            stroke={getScoreColor(safeScore)}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
            style={{
              filter: "drop-shadow(0 0 8px rgba(30, 215, 96, 0.4))",
            }}
          />
        </svg>

        {/* Center value */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={cn("font-bold", text)}
            style={{ color: getScoreColor(safeScore) }}
          >
            {safeScore}
          </span>
        </div>
      </div>

      {showLabel && (
        <p className="text-sm text-muted-foreground font-medium">
          TrustScore
        </p>
      )}
    </div>
  )
}
