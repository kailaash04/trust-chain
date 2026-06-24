import api from "@/lib/api"

/* ---------------- TYPES ---------------- */

export interface Transaction {
  _id: string
  orderId: string
  productId: any
  buyerId: {
    _id: string
    name: string
    email: string
  }
  vendorId: {
    _id: string
    name: string
    email: string
  }
  quantity: number
  amount: number
  status: string
  updatedAt: string

  escrow: {
    status: "INITIATED" | "LOCKED" | "VERIFIED" | "RELEASED"
    amountHeld: number
  }

  shippingProof?: {
    cid: string
    hash: string
  }

  deliveryProofTxHash?: string
}

/* ---------------- API ---------------- */

/**
 * Buyer creates transaction (lock stock)
 */
export const createTransaction = async (payload: {
  productId: string
  quantity: number
}) => {
  const res = await api.post("/api/transactions", payload)
  return res.data as Transaction
}

/**
 * Buyer pays after vendor accepts
 * → status = PAID
 * → escrow = INITIATED
 */
export const payForTransaction = async (transactionId: string) => {
  const res = await api.post(
    `/api/transactions/${transactionId}/pay`
  )
  return res.data as Transaction
}
/**
 * Buyer confirms delivery
 * → escrow VERIFIED
 */
export const confirmDelivery = async (
  transactionId: string,
  deliveryCid: string
) => {
  const res = await api.post(
    `/api/transactions/${transactionId}/deliver`,
    { deliveryCid }
  )
  return res.data as Transaction
}



export const markTransactionAsShipped = async (
  transactionId: string,
  file: File,
  expectedDeliveryAt: string
) => {
  // 1️⃣ Upload shipping proof to IPFS
  const uploadForm = new FormData()
  uploadForm.append("file", file)

  const uploadRes = await api.post("/api/files/upload", uploadForm, {
    headers: { "Content-Type": "multipart/form-data" },
  })

  const { cid, fileHash } = uploadRes.data

  // 2️⃣ Mark transaction as shipped
  const res = await api.post(
    `/api/transactions/${transactionId}/ship`,
    {
      shippingCid: cid,
      shippingHash: fileHash,
      expectedDeliveryAt, // ✅ NEW FIELD
    }
  )

  return res.data
}

export const sendDeliveryOtp = async (transactionId: string) => {
  await api.post(`/api/transactions/${transactionId}/delivery-otp`)
}

export const verifyDeliveryOtp = async (
  transactionId: string,
  otp: string
) => {
  await api.post(`/api/transactions/${transactionId}/verify-delivery-otp`, {
    otp,
  })

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("refresh-dashboard"))
  }
}


export const raiseTransactionDispute = async (
  transactionId: string,
  type:
    | "NOT_RECEIVED"
    | "PARTIAL_DELIVERY"
    | "DAMAGED"
    | "WRONG_ITEM"
    | "OTHER",
  message: string,
  file?: File
) => {
  let evidence = null

  // Optional image upload
  if (file) {
    const form = new FormData()
    form.append("file", file)

    const uploadRes = await api.post("/api/files/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    })

    evidence = uploadRes.data.cid
  }

  const res = await api.post(
    `/api/transactions/${transactionId}/dispute`,
    {
      type,
      message,
      evidence, // optional
    }
  )

  return res.data
}



/* ---------------- FETCH APIs ---------------- */

// 🔹 Get all my transactions (buyer + vendor)
export const getMyTransactions = async () => {
  const res = await api.get("/api/transactions")
  return res.data as Transaction[]
}

// 🔹 Get single transaction
export const getTransactionById = async (transactionId: string) => {
  const res = await api.get(`/api/transactions/${transactionId}`)
  return res.data as Transaction
}

export const getTransactionSummary = async (role: "buyer" | "vendor") => {
  const res = await api.get("/api/transactions/summary", {
    params: { role }
  })

  return res.data as {
    role: string
    totalTransactions: number
    completedTransactions: number
    totalVolume: number
  }
}