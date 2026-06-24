import { Lock, PackageCheck, CheckCircle, Circle } from "lucide-react"
import { cn } from "@/lib/utils"

interface EscrowTimelineProps {
  status: "initiated" | "locked" | "in-transit" | "released"
  className?: string
}

export function EscrowTimeline({ status, className }: EscrowTimelineProps) {
  const stages = [
    { key: "initiated", label: "Initiated", icon: Circle },
    { key: "locked", label: "Locked in Escrow", icon: Lock },
    { key: "in-transit", label: "Delivery Verified", icon: PackageCheck },
    { key: "released", label: "Released", icon: CheckCircle },
  ]

  const currentIndex = stages.findIndex((s) => s.key === status)

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {stages.map((stage, index) => {
        const Icon = stage.icon
        const isActive = index <= currentIndex
        const isCurrent = index === currentIndex

        return (
          <div key={stage.key} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                  isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  isCurrent && "glow-green",
                )}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={cn(
                  "text-xs font-medium whitespace-nowrap",
                  isActive ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {stage.label}
              </span>
            </div>
            {index < stages.length - 1 && (
              <div
                className={cn("h-0.5 w-8 md:w-16 transition-all", index < currentIndex ? "bg-primary" : "bg-border")}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
