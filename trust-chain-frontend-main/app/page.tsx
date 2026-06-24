import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, Lock, BarChart3, FileCheck, ArrowRight } from "lucide-react"

export default function LandingPage() {
  const features = [
    {
      icon: Lock,
      title: "Escrow-Secured Payments",
      description: "Funds locked until delivery confirmation, protecting both parties in every transaction",
    },
    {
      icon: Shield,
      title: "Blockchain Verification",
      description: "Immutable transaction records on Ethereum ensuring complete transparency and trust",
    },
    {
      icon: BarChart3,
      title: "TrustScore Analytics",
      description: "ML-powered reputation system tracking reliability, punctuality, and performance",
    },
    {
      icon: FileCheck,
      title: "IPFS Document Storage",
      description: "Decentralized, tamper-proof storage of invoices, contracts, and delivery proofs",
    },
  ]

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">TrustChain</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-medium">Blockchain-Enabled Supply Chain Trust</span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-balance">
            Trust, Transparency & Analytics for <span className="text-primary">MSMEs</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto text-pretty">
            Secure your supply chain with escrow payments, blockchain verification, and intelligent trust scoring. Built
            for the future of B2B commerce.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="gap-2">
                Start Building Trust
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">
                Login
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need for Trusted Transactions</h2>
            <p className="text-muted-foreground text-lg">
              Comprehensive platform for secure, transparent, and verified supply chain operations
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <GlassCard key={index} className="group hover:glow-green transition-all">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </GlassCard>
              )
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-20">
        <GlassCard className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Active Users", value: "2,500+" },
              { label: "Transactions", value: "45K+" },
              { label: "Total Volume", value: "₹12.5Cr" },
              { label: "Avg TrustScore", value: "89" },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Transform Your Supply Chain?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of MSMEs building trust and transparency in their business operations
          </p>
          <Link href="/register">
            <Button size="lg" className="gap-2">
              Create Your Account
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-semibold">TrustChain</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
              <Link href="/about" className="hover:text-foreground transition-colors">
                About
              </Link>
              <Link href="/docs" className="hover:text-foreground transition-colors">
                Documentation
              </Link>
              <Link href="/faq" className="hover:text-foreground transition-colors">
                FAQ
              </Link>
              <Link href="/how-it-works" className="hover:text-foreground transition-colors">
                How It Works
              </Link>
              <Link href="/contact-us" className="hover:text-foreground transition-colors">
                Contact Us
              </Link>
              <Link href="/shipping" className="hover:text-foreground transition-colors">
                Shipping
              </Link>
              <Link href="/cancellation-refunds" className="hover:text-foreground transition-colors">
                Cancellation & Refunds
              </Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">
                Terms & Conditions
              </Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
            </div>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            © 2025 TrustChain. Built for academic research and MSME empowerment.
          </p>
        </div>
      </footer>
    </div>
  )
}
