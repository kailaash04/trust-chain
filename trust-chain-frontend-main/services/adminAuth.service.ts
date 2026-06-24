import api from "@/lib/api"

export const adminLogin = async (email: string, password: string) => {
  const res = await api.post("/api/admin/auth/login", { email, password })
  return res.data
}

export const getCurrentAdmin = async () => {
  const res = await api.get("/api/admin/auth/me")
  return res.data
}
