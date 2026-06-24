import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft } from "lucide-react"

export default function TermsPage() {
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Terms & Conditions</h1>
          <p className="text-muted-foreground mb-8">Last updated: January 2025</p>

          <GlassCard className="prose prose-invert max-w-none">
            <div className="space-y-6 text-muted-foreground leading-relaxed">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">1. Acceptance of Terms</h2>
                <p>
                  By accessing and using TrustChain ("the Platform"), you accept and agree to be bound by these Terms
                  and Conditions. If you do not agree to these terms, please do not use the Platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">2. Platform Purpose</h2>
                <p>
                  TrustChain is an academic research platform designed to facilitate secure B2B transactions for MSMEs
                  using blockchain technology, escrow systems, and trust scoring mechanisms. The platform is provided
                  for research and demonstration purposes.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">3. User Eligibility</h2>
                <p>To use TrustChain, you must:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Be at least 18 years of age</li>
                  <li>Represent a legitimate business entity</li>
                  <li>Provide accurate and complete registration information</li>
                  <li>Comply with all applicable laws and regulations</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">4. Account Responsibilities</h2>
                <p>You are responsible for:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Maintaining the confidentiality of your account credentials</li>
                  <li>All activities that occur under your account</li>
                  <li>Notifying us immediately of any unauthorized access</li>
                  <li>Ensuring all information provided is accurate and up-to-date</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">5. Escrow Services</h2>
                <p>
                  Our escrow system holds payments until delivery confirmation. By using this service, you agree that:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Funds will be locked upon transaction initiation</li>
                  <li>Release requires buyer confirmation or auto-release after grace period</li>
                  <li>Disputes will be reviewed by our admin team</li>
                  <li>Platform fees apply to all transactions</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">6. TrustScore System</h2>
                <p>
                  The TrustScore is calculated using machine learning algorithms based on transaction history, delivery
                  reliability, payment punctuality, and other factors. The score is provided for informational purposes
                  and does not constitute a guarantee of future performance.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">7. Blockchain Records</h2>
                <p>
                  Transaction data recorded on the blockchain is immutable and permanent. By using the Platform, you
                  acknowledge that certain transaction information will be publicly visible on the blockchain.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">8. Prohibited Activities</h2>
                <p>Users may not:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Engage in fraudulent or illegal activities</li>
                  <li>Manipulate TrustScore through false transactions</li>
                  <li>Upload malicious content or viruses</li>
                  <li>Harass or abuse other users</li>
                  <li>Attempt to circumvent escrow systems</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">9. Limitation of Liability</h2>
                <p>
                  TrustChain is provided "as is" for research purposes. We are not liable for any losses, damages, or
                  disputes arising from platform use. Users engage in transactions at their own risk.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">10. Dispute Resolution</h2>
                <p>
                  In case of disputes, our admin team will review evidence from both parties and make a fair decision.
                  The decision of the admin team is final and binding.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">11. Changes to Terms</h2>
                <p>
                  We reserve the right to modify these terms at any time. Continued use of the Platform after changes
                  constitutes acceptance of modified terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">12. Contact</h2>
                <p>
                  For questions about these Terms & Conditions, please contact us through the support section of the
                  Platform.
                </p>
              </section>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
