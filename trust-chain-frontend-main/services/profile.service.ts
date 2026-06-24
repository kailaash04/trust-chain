import api from "@/lib/api"

export const getMyProfile = async () => {
  const res = await api.get("/api/profile/me")
  return res.data
}
export interface BusinessProfilePayload {
  companyName?: string
  businessType?: string
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  pin?: string
  gstNumber?: string

  // ✅ ADD BANK NESTED
  bank?: {
    bankName?: string
    accountHolderName?: string
    accountNumber?: string
    ifscCode?: string
    branchName?: string
  }
}

export type UpdateProfilePayload = {
  name?: string
  phone?: string

  // 🔐 for secure verification
  passwordConfirm?: string

  // 📋 business + bank
  profile?: BusinessProfilePayload
}

export const updateMyProfile = async (payload: UpdateProfilePayload) => {
  const res = await api.put("/api/profile/me", payload)
  return res.data
}

export const switchUserRole = async () => {
  const res = await api.put("/api/profile/switch-role")
  return res.data
}

export const getUserEvents = async (mode?: "buyer" | "vendor") => {
  const res = await api.get("/api/profile/events")
  const events = res.data.events

  if (!mode) return events

  return events.filter((e: any) => e.mode === mode)
}

export const verifyProfilePassword = async (password: string) => {
  const res = await api.post("/api/profile/verify-password", {
    password,
  })
  return res.data
}