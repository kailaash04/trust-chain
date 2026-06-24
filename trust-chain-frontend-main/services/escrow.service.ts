import api from "@/lib/api"

/* ---------------- TYPES ---------------- */

export type EscrowStatus =
  | "INITIATED"
  | "LOCKED"
  | "VERIFIED"
  | "RELEASED"

export interface EscrowTransaction {
  _id: string
  orderId: string

  productId?: {
    _id: string
    name: string
  }

  buyerId: {
    _id: string
    name: string
  }

  vendorId: {
    _id: string
    name: string
  }

  amount: number

  escrow: {
    status: "INITIATED" | "LOCKED" | "VERIFIED" | "RELEASED"
    amountHeld?: number
    releasedAt?: string
  }

  status:
    | "CREATED"
    | "ACCEPTED"
    | "PAID"
    | "DELIVERED"
    | "RELEASED"

  createdAt: string
}

/* ---------------- API ---------------- */

/**
 * Get all escrow transactions
 * (buyer + vendor view)
 */
export const getMyEscrowTransactions = async () => {
  const res = await api.get("/api/escrow/my")

  return res.data as {
    summary: {
      totalReleased: number
      totalLocked: number
    }
    transactions: EscrowTransaction[]
  }
}

export const getVendorPayouts = async () => {
  const res = await api.get("/api/escrow/vendor/payouts")
  return res.data
}