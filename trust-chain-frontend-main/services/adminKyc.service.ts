import api from "@/lib/api"

export const getUsersPendingKyc = async () => {
  const res = await api.get("/api/admin/users/kyc-pending")
  return res.data
}

export const getKycWithDocuments = async () => {
  const res = await api.get("/api/admin/kyc/pending")
  return res.data
}

export const approveKyc = async (userId: string) =>
  api.put(`/api/admin/kyc/approve/${userId}`)

export const rejectKyc = async (userId: string) =>
  api.put(`/api/admin/kyc/reject/${userId}`)

export const getKycUserProfile = async (userId: string) => {
  const res = await api.get(`/api/admin/kyc/profile/${userId}`)
  return res.data
}