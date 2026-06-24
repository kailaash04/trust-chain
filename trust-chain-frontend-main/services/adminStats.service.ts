import api from "@/lib/api"

export const getAdminStats = async () => {
  const res = await api.get("/api/admin/stats")
  return res.data
}
