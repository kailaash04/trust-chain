import { Shield, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface VerifiedBadgeProps {
  verified: boolean
   size?: "sm" | "md"
  className?: string
  showText?: boolean
}

export function VerifiedBadge({
  verified,
  size = "md",
  className,
  showText = false,
}: VerifiedBadgeProps) {
  if (!verified) return null

  const sizeClasses =
    size === "sm"
      ? "text-xs px-2 py-0.5 gap-1"
      : "text-sm px-3 py-1 gap-1.5"

  const iconSize =
    size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        "bg-primary/10 text-primary border border-primary/20",
        sizeClasses,
        className
      )}
    >
      <Shield className={iconSize} />
      <Check className={size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3"} />
      {showText && <span>Verified</span>}
    </div>
  )
}