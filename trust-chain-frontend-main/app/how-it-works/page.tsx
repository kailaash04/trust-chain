import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft, UserPlus, Search, ShoppingCart, Lock, Truck, CheckCircle, BarChart3 } from "lucide-react"

export default function HowItWorksPage() {
  const steps = [
    {
      icon: UserPlus,
      title: "1. Create Account & Verify",
      description:
        "Sign up and complete KYC verification with business documents. Get your initial TrustScore based on provided information.",
    },
    {
      icon: Search,
      title: "2. Browse Marketplace",
      description:
        "Explore agri-based products from verified vendors. Filter by category, price, and vendor TrustScore to find the right match.",
    },
    {
      icon: ShoppingCart,
      title: "3. Initiate Purchase",
      description:
        "Add products to cart and proceed to checkout. Review vendor details, product specifications, and delivery terms.",
    },
    {
      icon: Lock,
      title: "4. Secure Escrow Payment",
      description:
        "Make payment through secure gateway. Funds are locked in escrow and recorded on blockchain. Neither party can access until delivery confirmation.",
    },
    {
      icon: Truck,
      title: "5. Vendor Ships Product",
      description:
        "Vendor accepts order and ships product. Tracking information shared with buyer. Delivery documents uploaded to IPFS.",
    },
    {
      icon: CheckCircle,
      title: "6. Confirm Delivery",
      description:
        "Buyer confirms receipt and quality. Funds automatically released from escrow to vendor. Transaction recorded permanently on blockchain.",
    },
    {
      icon: BarChart3,
      title: "7. TrustScore Updates",
      description:
        "Both parties' TrustScores updated based on transaction success. On-time delivery and payment improve scores, building reputation.",
    },
  ]

  const modes = [
    {
      title: "Buyer Mode",
      description: "Purchase products with escrow protection",
      features: [
        "Browse marketplace",
        "View vendor TrustScores",
        "Secure checkout with escrow",
        "Track orders in real-time",
        "Confirm delivery to release funds",
        "Rate vendors after transaction",
      ],
    },
    {
      title: "Vendor Mode",
      description: "List products and manage your business",
      features: [
        "Add product listings",
        "Set prices and specifications",
        "Receive orders with payment guaranteed",
        "Manage inventory",
        "View sales analytics",
        "Build reputation through TrustScore",
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold">TrustChain</span>
            </div>
          </div>
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="mb-16 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">How TrustChain Works</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              A step-by-step guide to secure, transparent transactions using blockchain and escrow technology
            </p>
          </div>

          {/* Process Steps */}
          <div className="mb-16">
            <h2 className="text-3xl font-semibold mb-8 text-center">Transaction Process</h2>
            <div className="space-y-6">
              {steps.map((step, index) => {
                const Icon = step.icon
                return (
                  <GlassCard key={index} className="hover:glow-green transition-all">
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-primary" />
                      </div>
                      <div className="flex-1 pt-2">
                        <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                      </div>
                    </div>
                  </GlassCard>
                )
              })}
            </div>
          </div>

          {/* Buyer/Vendor Modes */}
          <div className="mb-16">
            <h2 className="text-3xl font-semibold mb-8 text-center">Dual Mode System</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {modes.map((mode, index) => (
                <GlassCard key={index}>
                  <h3 className="text-2xl font-semibold mb-2">{mode.title}</h3>
                  <p className="text-muted-foreground mb-6">{mode.description}</p>
                  <ul className="space-y-3">
                    {mode.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              ))}
            </div>
            <p className="text-center text-muted-foreground mt-6">
              Switch between modes anytime using the toggle in your dashboard navigation
            </p>
          </div>

          {/* Technology Explanation */}
          <div className="mb-16">
            <h2 className="text-3xl font-semibold mb-8 text-center">Technology Behind TrustChain</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <GlassCard>
                <h3 className="text-xl font-semibold mb-3">Blockchain Verification</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Every transaction is recorded on the Ethereum blockchain, creating an immutable and transparent
                  record. This prevents data tampering and provides verifiable proof.
                </p>
                <p className="text-sm text-muted-foreground">
                  Transaction Hash: Each transaction gets a unique hash that can be verified on blockchain explorers.
                </p>
              </GlassCard>

              <GlassCard>
                <h3 className="text-xl font-semibold mb-3">IPFS Document Storage</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Invoices, contracts, and delivery proofs are stored on IPFS (InterPlanetary File System), a
                  decentralized storage network that ensures files cannot be altered or deleted.
                </p>
                <p className="text-sm text-muted-foreground">
                  IPFS CID: Each document gets a unique Content Identifier for permanent access.
                </p>
              </GlassCard>

              <GlassCard>
                <h3 className="text-xl font-semibold mb-3">Escrow Smart Contracts</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Payments are locked in escrow until delivery confirmation. Smart contracts automatically release funds
                  when conditions are met, eliminating the need for intermediaries.
                </p>
                <p className="text-sm text-muted-foreground">
                  Automated: No manual intervention needed once delivery is confirmed.
                </p>
              </GlassCard>

              <GlassCard>
                <h3 className="text-xl font-semibold mb-3">ML-Powered TrustScore</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Machine learning algorithms analyze transaction patterns, delivery reliability, payment history, and
                  communication quality to calculate TrustScores ranging from 0-100.
                </p>
                <p className="text-sm text-muted-foreground">
                  Dynamic: Scores update in real-time based on your transaction behavior.
                </p>
              </GlassCard>
            </div>
          </div>

          {/* CTA Section */}
          <GlassCard className="text-center">
            <h2 className="text-2xl font-semibold mb-3">Ready to Get Started?</h2>
            <p className="text-muted-foreground mb-6">
              Join TrustChain today and experience secure, transparent supply chain transactions
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg">Create Account</Button>
              </Link>
              <Link href="/docs">
                <Button size="lg" variant="outline">
                  Read Documentation
                </Button>
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
