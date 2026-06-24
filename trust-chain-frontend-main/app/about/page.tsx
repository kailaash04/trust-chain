import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft, Target, Users, TrendingUp, Award } from "lucide-react"

export default function AboutPage() {
  const values = [
    {
      icon: Shield,
      title: "Trust & Transparency",
      description: "Building confidence through blockchain verification and transparent transaction records",
    },
    {
      icon: Users,
      title: "MSME Empowerment",
      description: "Leveling the playing field for small and medium enterprises in supply chain operations",
    },
    {
      icon: TrendingUp,
      title: "Innovation",
      description: "Leveraging cutting-edge technology to solve real-world supply chain challenges",
    },
    {
      icon: Award,
      title: "Quality & Reliability",
      description: "Ensuring high standards through ML-powered trust scoring and escrow protection",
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
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">About TrustChain</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              TrustChain is a blockchain-enabled supply chain trust platform designed to empower Micro, Small, and
              Medium Enterprises (MSMEs) with transparent, secure, and reliable transaction capabilities.
            </p>
          </div>

          {/* Mission Section */}
          <GlassCard className="mb-12">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  To revolutionize supply chain operations for MSMEs by providing a trust-based platform that eliminates
                  fraud, reduces transaction risks, and builds long-term business relationships through transparency and
                  accountability.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  We believe that every small business deserves access to the same level of security and trust that
                  large enterprises enjoy. By leveraging blockchain technology, machine learning, and escrow systems, we
                  make this possible.
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Story Section */}
          <GlassCard className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Our Story</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                TrustChain was born from extensive academic research into supply chain challenges faced by MSMEs in
                India. Through surveys and interviews with over 200 small business owners, we identified a critical gap:
                the lack of trust between unknown trading partners.
              </p>
              <p>
                Traditional supply chains rely heavily on established relationships and word-of-mouth reputation.
                However, this creates barriers for new entrants and limits growth opportunities for small businesses.
                Payment frauds, delivery disputes, and documentation issues plague the sector.
              </p>
              <p>
                We developed TrustChain to solve these problems using blockchain immutability for transaction records,
                escrow systems for payment security, IPFS for document verification, and machine learning for reputation
                scoring. The result is a platform where trust is quantifiable, transactions are secure, and growth is
                accessible to all.
              </p>
            </div>
          </GlassCard>

          {/* Values Grid */}
          <div className="mb-12">
            <h2 className="text-2xl font-semibold mb-6">Our Values</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {values.map((value, index) => {
                const Icon = value.icon
                return (
                  <GlassCard key={index}>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">{value.title}</h3>
                        <p className="text-sm text-muted-foreground">{value.description}</p>
                      </div>
                    </div>
                  </GlassCard>
                )
              })}
            </div>
          </div>

          {/* Technology Section */}
          <GlassCard className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Technology Stack</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                <strong className="text-foreground">Blockchain:</strong> Ethereum Sepolia testnet for transaction
                recording, ensuring immutability and transparency
              </p>
              <p>
                <strong className="text-foreground">IPFS:</strong> Decentralized file storage for invoices, contracts,
                and delivery proofs
              </p>
              <p>
                <strong className="text-foreground">Machine Learning:</strong> Custom algorithms for TrustScore
                calculation based on transaction patterns and behavior
              </p>
              <p>
                <strong className="text-foreground">Escrow System:</strong> Secure payment locking mechanism with
                automated release based on delivery confirmation
              </p>
            </div>
          </GlassCard>

          {/* Academic Section */}
          <GlassCard>
            <h2 className="text-2xl font-semibold mb-4">Academic Research</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              TrustChain is developed as part of academic research focused on improving supply chain efficiency and
              trust for MSMEs in developing economies. The platform serves as a proof-of-concept for blockchain
              integration in small business operations.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              This research aims to contribute to the academic understanding of blockchain applications in supply chain
              management, trust-building mechanisms in B2B transactions, and the role of technology in MSME empowerment.
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
