import api from "@/lib/api"

/* ================================
   USER TRUST
================================ */

/**
 * Get trust scores for a user
 * (buyer + vendor + overall + history)
 */
export const getUserTrust = async (userId: string) => {
  const res = await api.get(`/api/trust/${userId}`)
  return res.data as {
    userId: string
    buyerTrustScore: number
    vendorTrustScore: number
    overallTrustScore: number
    history: any[]
  }
}

/**
 * Get only buyer trust score
 */
export const getBuyerTrustScore = async (userId: string) => {
  const res = await api.get(`/api/trust/${userId}`)
  return res.data.buyerTrustScore as number
}

/**
 * Get only vendor trust score
 */
export const getVendorTrustScore = async (userId: string) => {
  const res = await api.get(`/api/trust/${userId}`)
  return res.data.vendorTrustScore as number
}

/**
 * Get overall trust score
 */
export const getOverallTrustScore = async (userId: string) => {
  const res = await api.get(`/api/trust/${userId}`)
  return res.data.overallTrustScore as number
}

/* ================================
   ADMIN (OPTIONAL)
================================ */

/**
 * Admin view a single user's trust
 */
export const getUserTrustAdmin = async (userId: string) => {
  const res = await api.get(`/api/trust/admin/${userId}`)
  return res.data
}

/**
 * Admin list all trust scores
 */
export const getAllTrustScores = async () => {
  const res = await api.get(`/api/trust`)
  return res.data
}

/* ================================
   DASHBOARD (ALREADY YOURS)
================================ */

export const getDashboardSummary = async () => {
  const res = await api.get(`/api/dashboard/summary`)
  return res.data
}
