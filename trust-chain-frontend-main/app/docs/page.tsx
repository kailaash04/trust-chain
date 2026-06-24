import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft, BookOpen, Code, Database, Lock } from "lucide-react"

export default function DocsPage() {
  const sections = [
    {
      icon: BookOpen,
      title: "Getting Started",
      description: "Learn the basics of TrustChain and set up your account",
      topics: ["Creating an account", "Profile verification", "Understanding TrustScore", "First transaction"],
    },
    {
      icon: Lock,
      title: "Escrow System",
      description: "How our secure escrow payment system works",
      topics: [
        "Initiating escrow",
        "Payment locking mechanism",
        "Delivery confirmation",
        "Fund release process",
        "Dispute resolution",
      ],
    },
    {
      icon: Database,
      title: "Blockchain Integration",
      description: "Understanding blockchain verification and IPFS storage",
      topics: [
        "Transaction recording on Ethereum",
        "Viewing blockchain records",
        "IPFS document storage",
        "Data immutability",
      ],
    },
    {
      icon: Code,
      title: "API Documentation",
      description: "Technical documentation for developers",
      topics: ["REST API endpoints", "Authentication", "Webhooks", "Rate limiting", "Error handling"],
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
              <span className="text-xl font-bold">TrustChain Docs</span>
            </div>
          </div>
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Documentation</h1>
            <p className="text-xl text-muted-foreground">
              Everything you need to know about using TrustChain for secure supply chain transactions
            </p>
          </div>

          {/* Documentation Sections */}
          <div className="grid md:grid-cols-2 gap-6">
            {sections.map((section, index) => {
              const Icon = section.icon
              return (
                <GlassCard key={index} className="hover:glow-green transition-all">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">{section.title}</h3>
                      <p className="text-muted-foreground text-sm mb-4">{section.description}</p>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {section.topics.map((topic, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <div className="w-1 h-1 rounded-full bg-primary" />
                        <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                          {topic}
                        </span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              )
            })}
          </div>

          {/* Quick Links */}
          <GlassCard className="mt-12">
            <h3 className="text-xl font-semibold mb-6">Quick Links</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <Link href="/faq" className="text-primary hover:underline">
                Frequently Asked Questions →
              </Link>
              <Link href="/how-it-works" className="text-primary hover:underline">
                How TrustChain Works →
              </Link>
              <Link href="/about" className="text-primary hover:underline">
                About Us →
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
