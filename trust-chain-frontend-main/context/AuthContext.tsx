"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react"

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../services/auth.service"
import { adminLogin as adminLoginService } from "../services/adminAuth.service"
import { getCurrentAdmin } from "@/services/adminAuth.service"
import type { KycStatus } from "@/hooks/useKycGuard"
import { getMyKyc } from "@/services/kyc.service"
// =======================
// Helpers
// =======================
function normalizeKycStatus(status?: string): KycStatus {
  if (!status) return undefined

  const s = status.toLowerCase()

  if (s === "approved" || s === "verified") return "verified"
  if (s === "pending") return "pending"
  if (s === "rejected") return "rejected"

  return undefined
}

// =======================
// Types
// =======================
interface User {
  id: string
  name: string
  email: string
  role: "buyer" | "vendor" | "admin"
  activeRole?: "buyer" | "vendor"
  kyc?: {
    status?: KycStatus
  }
  trustScore?: number
  blockchainAddress?: string
  verified?: boolean
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  adminLogin: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// =======================
// Provider
// =======================
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // =======================
  // REFRESH USER / ADMIN
  // =======================
  const refreshUser = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const payload: any = JSON.parse(atob(token.split(".")[1]))

      // 🔐 ADMIN
      if (payload.type === "admin") {
        const res = await getCurrentAdmin()
        setUser({
          id: res.admin.id,
          name: res.admin.name,
          email: res.admin.email,
          role: "admin",
        })
        return
      }

      // 👤 USER
      const res = await getCurrentUser()

let kycStatus: KycStatus = undefined

try {
  const kycRes = await getMyKyc()
  kycStatus = normalizeKycStatus(kycRes.status)
} catch {
  // user may not have submitted KYC yet
}

setUser({
  id: res.user._id,
  name: res.user.name,
  email: res.user.email,
  role: res.user.role,
  activeRole: res.user.activeRole,
  trustScore: res.user.overallTrustScore,
  blockchainAddress: res.user.blockchainAddress,
  verified: res.user.verified,
  kyc: {
    status: kycStatus,
  },
})
    } catch {
      localStorage.removeItem("token")
      setUser(null)
    }
  }

  // =======================
  // AUTO LOGIN
  // =======================
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      setLoading(false)
      return
    }

    refreshUser().finally(() => setLoading(false))
  }, [])

  // =======================
  // ACTIONS
  // =======================
  const login = async (email: string, password: string) => {
    const data = await loginUser({ email, password })
    localStorage.setItem("token", data.token)
    await refreshUser()
  }

  const adminLogin = async (email: string, password: string) => {
    const data = await adminLoginService(email, password)
    localStorage.setItem("token", data.token)
    await refreshUser()
  }

  const register = async (name: string, email: string, password: string) => {
    const data = await registerUser({
      name,
      email,
      password,
      role: "buyer",
    })
    localStorage.setItem("token", data.token)
    await refreshUser()
  }

  const logout = () => {
    localStorage.removeItem("token")
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        adminLogin,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// =======================
// Hook
// =======================
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
