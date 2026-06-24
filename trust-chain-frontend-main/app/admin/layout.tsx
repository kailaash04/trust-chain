// app/admin/layout.tsx
"use client"

import { useAuth } from "@/context/AuthContext"
import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Menu, X, BarChart2, PieChart, ShieldCheck, Users as UsersIcon, LogOut, Shield } from "lucide-react"
import { ShieldAlert } from "lucide-react"

const navLinks = [
  { label: "Stats", href: "/admin/overview", icon: BarChart2 },
  { label: "Analytics", href: "/admin/analytics", icon: PieChart },
    { label: "Fraud Monitor", href: "/admin/fraud", icon: ShieldAlert }, // 👈 NEW
  { label: "KYC", href: "/admin/kyc", icon: ShieldCheck },
  { label: "Users", href: "/admin/users", icon: UsersIcon },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (loading) return

    if (!user || user.role !== "admin") {
      router.replace("/login")
    }
  }, [user, loading, router])

  if (loading || !user || user.role !== "admin") return null

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar for desktop - glass, logo, nav, logout bottom */}
      <aside className="hidden md:flex md:flex-col w-64 border-r border-border glass bg-muted/60">
        <div className="p-6 border-b border-border">
          <Link href="/admin/overview" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">TrustChain</span>
          </Link>
        </div>
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all " +
                      (isActive
                        ? "bg-[#1ed760] text-black"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground")
                    }
                    style={isActive ? { boxShadow: "none" } : {}}
                  >
                    <Icon className={"w-5 h-5 " + (isActive ? "text-black" : "")} />
                    <span className="font-medium">{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-4 border-t border-border">
          <Button variant="outline" className="w-full gap-2 bg-transparent" onClick={() => { logout(); router.push("/login"); }}>
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Sidebar for mobile - glass, logo, nav, logout bottom */}
      <div className="md:hidden fixed top-0 left-0 z-40">
        <button
          className="m-4 p-2 rounded-md bg-muted/80 border border-border"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setSidebarOpen(false)}>
            <aside
              className="absolute top-0 left-0 h-full w-64 bg-muted/95 border-r border-border flex flex-col shadow-lg glass"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b border-border">
                <Link href="/admin/overview" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                    <Shield className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <span className="text-xl font-bold">TrustChain</span>
                </Link>
                <button onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="flex-1 p-4 overflow-y-auto">
                <ul className="space-y-2">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className={
                            "flex items-center gap-3 px-4 py-3 rounded-lg transition-all " +
                            (isActive
                              ? "bg-[#1ed760] text-black"
                              : "hover:bg-muted text-muted-foreground hover:text-foreground")
                          }
                          style={isActive ? { boxShadow: "none" } : {}}
                          onClick={() => setSidebarOpen(false)}
                        >
                          <Icon className={"w-5 h-5 " + (isActive ? "text-black" : "")} />
                          <span className="font-medium">{link.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <div className="p-4 border-t border-border">
                <Button variant="outline" className="w-full gap-2 bg-transparent" onClick={() => { setSidebarOpen(false); logout(); router.push("/login"); }}>
                  <LogOut className="w-4 h-4" />
                  Logout
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-4 md:p-8">{children}</div>
      </main>
    </div>
  )
}
