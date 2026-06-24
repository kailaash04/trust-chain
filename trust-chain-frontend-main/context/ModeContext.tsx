"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { switchUserRole } from "@/services/profile.service"
import { useAuth } from "./AuthContext"

export type Mode = "buyer" | "vendor"

interface ModeContextType {
  currentMode: Mode | null
  toggleMode: () => Promise<void>
  setMode: (mode: Mode) => void
}

const ModeContext = createContext<ModeContextType | undefined>(undefined)

export function ModeProvider({ children }: { children: ReactNode }) {
  const { user, loading, refreshUser } = useAuth()

  /**
   * null = mode not applicable (admin / public)
   * buyer|vendor = valid MSME mode
   */
  const [currentMode, setCurrentMode] = useState<Mode | null>(null)

  useEffect(() => {
    if (loading) return

    // 🔐 ADMIN or PUBLIC USER → Mode not applicable
    if (!user || user.role === "admin") {
      setCurrentMode(null)
      return
    }

    // 👤 Buyer / Vendor
    if (user.activeRole) {
      setCurrentMode(user.activeRole)
    }
  }, [loading, user])

  // ✅ Switch role via backend (unchanged)
  const toggleMode = async () => {
    await switchUserRole()
    await refreshUser()
  }

  return (
    <ModeContext.Provider
      value={{
        currentMode,
        toggleMode,
        setMode: setCurrentMode,
      }}
    >
      {children}
    </ModeContext.Provider>
  )
}

export function useMode() {
  const context = useContext(ModeContext)
  if (!context) {
    throw new Error("useMode must be used within a ModeProvider")
  }
  return context
}