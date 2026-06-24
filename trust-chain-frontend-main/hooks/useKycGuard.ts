import { toast } from "sonner"

export type KycStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "verified"
  | undefined

export function kycGuard(status?: KycStatus) {
  if (status === "approved" || status === "verified") return true

  if (status === "pending") {
    toast.warning("KYC Pending", {
      description: "Please wait for admin approval",
    })
    return false
  }

  if (status === "rejected") {
    toast.error("KYC Rejected", {
      description: "Please resubmit valid documents",
    })
    return false
  }

  toast.error("KYC Required", {
    description: "Complete KYC to continue",
  })
  return false
}
