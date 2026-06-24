"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Shield,
  LayoutDashboard,
  ArrowLeftRight,
  Lock,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  ShoppingBag,
  Package,
  TrendingUp,
  ShoppingCart,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useMode } from "@/context/ModeContext"
import { VerifiedBadge } from "./VerifiedBadge"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { useEffect} from "react";
import { getUserTrust } from "@/services/trust.service";
interface DashboardLayoutProps {
  children: ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()
  const { currentMode, toggleMode } = useMode()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [trust, setTrust] = useState<{
  buyerScore: number;
  vendorScore: number;
} | null>(null);

const [trustLoading, setTrustLoading] = useState(false);

useEffect(() => {
  if (!user?.id) return;

  const fetchTrust = async () => {
    setTrustLoading(true);
    try {
      const data = await getUserTrust(user.id);
      console.log("Trust API response:", data); // <-- Add this
      setTrust({
        buyerScore: data.buyerTrustScore,
        vendorScore: data.vendorTrustScore,
      });
    } catch (err) {
      console.error("Failed to fetch trust score", err);
    } finally {
      setTrustLoading(false);
    }
  };

  fetchTrust();
}, [user?.id]);

const activeTrustScore =
  currentMode === "buyer"
    ? trust?.buyerScore
    : trust?.vendorScore;

  const handleLogout = () => {
    logout()
    router.push("/")
  }



  const buyerNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/marketplace", label: "Marketplace", icon: ShoppingBag },
    { href: "/buyer/orders", label: "My Orders", icon: ShoppingCart },
    { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
    { href: "/escrow", label: "Escrow", icon: Lock },
    { href: "/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/profile", label: "Profile", icon: User },
  ]

  const vendorNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/vendor/products", label: "My Products", icon: Package },
    { href: "/vendor/orders", label: "Orders Received", icon: ShoppingCart },
    { href: "/vendor/analytics", label: "Sales Analytics", icon: TrendingUp },
    { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
     { href: "/vendor/release", label: "Escrow & Payouts", icon: Lock },
    { href: "/profile", label: "Profile", icon: User },
  ]

  const navItems = currentMode === "buyer" ? buyerNavItems : vendorNavItems

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex md:flex-col w-64 border-r border-border glass">
        <div className="p-6 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">TrustChain</span>
          </Link>
        </div>
        {/* Mode Toggle */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-1">
            <button
              onClick={() => currentMode === "vendor" && toggleMode()}
              aria-pressed={currentMode === "buyer"}
              title="Switch to Buyer Mode"
              aria-label="Buyer Mode"
              className={cn(
                "w-20 md:w-24 flex-none px-1 py-1 rounded-md transition-all duration-200",
                currentMode === "buyer"
                  ? "bg-primary text-primary-foreground shadow-lg glow-green"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <div className="flex flex-col items-center">
                <div className={cn("w-7 h-7 rounded-full flex items-center justify-center mb-1",
                  currentMode === "buyer" ? "bg-primary text-primary-foreground" : "bg-muted/10 text-muted-foreground")}
                >
                  <ShoppingCart className={cn("w-4 h-4", currentMode === "buyer" ? "text-primary-foreground" : "text-muted-foreground")} />
                </div>
                <span className="text-xs font-semibold">Buyer</span>
                <span className="sr-only">Browse & Buy</span>
                {currentMode === "buyer" && (
                  <span className="mt-1 px-1 py-0.5 text-[8px] font-medium rounded-full bg-green-100 text-green-800">Active</span>
                )}
              </div>
            </button>

            <button
              onClick={() => currentMode === "buyer" && toggleMode()}
              aria-pressed={currentMode === "vendor"}
              title="Switch to Vendor Mode"
              aria-label="Vendor Mode"
              className={cn(
                "w-20 md:w-24 flex-none px-1 py-1 rounded-md transition-all duration-200",
                currentMode === "vendor"
                  ? "bg-primary text-primary-foreground shadow-lg glow-green"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <div className="flex flex-col items-center">
                <div className={cn("w-7 h-7 rounded-full flex items-center justify-center mb-1",
                  currentMode === "vendor" ? "bg-primary text-primary-foreground" : "bg-muted/10 text-muted-foreground")}
                >
                  <Package className={cn("w-4 h-4", currentMode === "vendor" ? "text-primary-foreground" : "text-muted-foreground")} />
                </div>
                <span className="text-xs font-semibold">Vendor</span>
                <span className="sr-only">List & Sell</span>
                {currentMode === "vendor" && (
                  <span className="mt-1 px-1 py-0.5 text-[8px] font-medium rounded-full bg-green-100 text-green-800">Active</span>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* User Info */}
        <div className="p-6 border-b border-border">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-semibold">{user?.name}</h3>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
            <VerifiedBadge verified={user?.verified ?? false} />
          </div>
          <div className="mt-3">
  <div className="text-xs text-muted-foreground mb-1">
    TrustScore {currentMode === "buyer" ? "(Buyer)" : "(Vendor)"}
  </div>

  {!trustLoading && typeof activeTrustScore === "number" && !isNaN(activeTrustScore) && (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${activeTrustScore}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-primary">
        {activeTrustScore}
      </span>
      
    </div>
  )}
</div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-border">
          <Button variant="outline" className="w-full gap-2 bg-transparent" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden border-b border-border glass">
        <div className="flex items-center justify-between p-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">TrustChain</span>
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-border p-4 space-y-4">
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-1">
              <button
                onClick={() => currentMode === "vendor" && toggleMode()}
                aria-pressed={currentMode === "buyer"}
                title="Switch to Buyer Mode"
                aria-label="Buyer Mode"
                className={cn(
                  "w-16 flex-none px-1 py-1 rounded-md transition-all duration-200",
                  currentMode === "buyer"
                    ? "bg-primary text-primary-foreground shadow-lg glow-green"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <div className="flex flex-col items-center">
                  <div className={cn("w-6 h-6 rounded-full flex items-center justify-center mb-1",
                    currentMode === "buyer" ? "bg-primary text-primary-foreground" : "bg-muted/10 text-muted-foreground")}
                  >
                    <ShoppingCart className={cn("w-4 h-4", currentMode === "buyer" ? "text-primary-foreground" : "text-muted-foreground")} />
                  </div>
                  <span className="text-xs font-medium">Buyer</span>
                  <span className="sr-only">Buyer Mode</span>
                </div>
              </button>

              <button
                onClick={() => currentMode === "buyer" && toggleMode()}
                aria-pressed={currentMode === "vendor"}
                title="Switch to Vendor Mode"
                aria-label="Vendor Mode"
                className={cn(
                  "w-16 flex-none px-1 py-1 rounded-md transition-all duration-200",
                  currentMode === "vendor"
                    ? "bg-primary text-primary-foreground shadow-lg glow-green"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <div className="flex flex-col items-center">
                  <div className={cn("w-6 h-6 rounded-full flex items-center justify-center mb-1",
                    currentMode === "vendor" ? "bg-primary text-primary-foreground" : "bg-muted/10 text-muted-foreground")}
                  >
                    <Package className={cn("w-4 h-4", currentMode === "vendor" ? "text-primary-foreground" : "text-muted-foreground")} />
                  </div>
                  <span className="text-xs font-medium">Vendor</span>
                  <span className="sr-only">Vendor Mode</span>
                </div>
              </button>
            </div>

            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold">{user?.name}</h3>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
              <VerifiedBadge verified={user?.verified ?? false} />
            </div>

            <nav>
              <ul className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-4 py-3 rounded-lg transition-all",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-muted text-muted-foreground hover:text-foreground",
                        )}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{item.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <Button variant="outline" className="w-full gap-2 bg-transparent" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-4 md:p-8">{children}</div>
      </main>
    </div>
  )
}
