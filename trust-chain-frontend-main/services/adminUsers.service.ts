// services/adminUsers.service.ts
import api from "@/lib/api"

export const getAdminUsers = async () => {
  const res = await api.get("/api/admin/users")
  return res.data
}

export const getAdminUserById = async (id: string) => {
  const res = await api.get(`/api/admin/users/${id}`)
  return res.data
}
