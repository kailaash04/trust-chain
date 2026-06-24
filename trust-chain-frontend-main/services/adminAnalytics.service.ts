import api from "@/lib/api"

export const getPlatformSuccessRate = async () => {
  const res = await api.get("/api/admin/analytics/platform-success")
  return res.data
}