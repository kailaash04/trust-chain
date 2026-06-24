import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft } from "lucide-react"

export default function PrivacyPage() {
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground mb-8">Last updated: January 2025</p>

          <GlassCard className="prose prose-invert max-w-none">
            <div className="space-y-6 text-muted-foreground leading-relaxed">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">1. Introduction</h2>
                <p>
                  TrustChain ("we", "our", "us") respects your privacy and is committed to protecting your personal
                  data. This Privacy Policy explains how we collect, use, and protect your information when you use our
                  Platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">2. Information We Collect</h2>
                <p>We collect the following types of information:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Account Information:</strong> Name, email, phone number,
                    business details
                  </li>
                  <li>
                    <strong className="text-foreground">KYC Documents:</strong> Business registration, GST certificates,
                    identity verification
                  </li>
                  <li>
                    <strong className="text-foreground">Transaction Data:</strong> Purchase history, payment
                    information, delivery records
                  </li>
                  <li>
                    <strong className="text-foreground">Blockchain Data:</strong> Public wallet addresses, transaction
                    hashes
                  </li>
                  <li>
                    <strong className="text-foreground">Usage Data:</strong> Platform interactions, IP address, device
                    information
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">3. How We Use Your Information</h2>
                <p>We use collected information to:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Provide and maintain the Platform services</li>
                  <li>Process transactions and manage escrow payments</li>
                  <li>Calculate and update TrustScores</li>
                  <li>Verify user identity and prevent fraud</li>
                  <li>Communicate about transactions and platform updates</li>
                  <li>Conduct academic research (anonymized data only)</li>
                  <li>Improve platform functionality and user experience</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">4. Data Storage and Security</h2>
                <p>We implement multiple security measures:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Blockchain:</strong> Transaction records stored immutably on
                    Ethereum
                  </li>
                  <li>
                    <strong className="text-foreground">IPFS:</strong> Documents stored on decentralized IPFS network
                  </li>
                  <li>
                    <strong className="text-foreground">Encryption:</strong> Sensitive data encrypted at rest and in
                    transit
                  </li>
                  <li>
                    <strong className="text-foreground">Access Controls:</strong> Role-based access to user data
                  </li>
                  <li>
                    <strong className="text-foreground">Regular Audits:</strong> Security assessments and updates
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">5. Data Sharing</h2>
                <p>We share your data only in the following circumstances:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">With Transaction Partners:</strong> Necessary information shared
                    with buyers/vendors in your transactions
                  </li>
                  <li>
                    <strong className="text-foreground">Public Blockchain:</strong> Transaction records visible on
                    public blockchain
                  </li>
                  <li>
                    <strong className="text-foreground">Legal Compliance:</strong> When required by law or legal process
                  </li>
                  <li>
                    <strong className="text-foreground">Academic Research:</strong> Anonymized, aggregated data for
                    research purposes
                  </li>
                </ul>
                <p className="mt-2">We never sell your personal information to third parties.</p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">6. Your Rights</h2>
                <p>You have the right to:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Access your personal data</li>
                  <li>Correct inaccurate information</li>
                  <li>Request data deletion (subject to legal requirements)</li>
                  <li>Object to data processing</li>
                  <li>Export your data</li>
                  <li>Withdraw consent at any time</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">7. Cookies and Tracking</h2>
                <p>
                  We use cookies and similar technologies to maintain user sessions, analyze platform usage, and improve
                  functionality. You can control cookies through your browser settings.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">8. Data Retention</h2>
                <p>
                  We retain your data for as long as your account is active or as needed to provide services. Some data
                  may be retained longer for legal, research, or business purposes. Blockchain records are permanent by
                  nature.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">9. Third-Party Services</h2>
                <p>
                  Our Platform integrates with third-party services (payment gateways, blockchain networks). These
                  services have their own privacy policies which govern their use of your information.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">10. Children's Privacy</h2>
                <p>
                  TrustChain is not intended for users under 18 years of age. We do not knowingly collect information
                  from children.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">11. Changes to Privacy Policy</h2>
                <p>
                  We may update this Privacy Policy periodically. We will notify users of significant changes via email
                  or platform notification. Continued use after changes constitutes acceptance.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">12. Contact Us</h2>
                <p>
                  For privacy-related questions or to exercise your rights, contact us through the Platform's support
                  section or email us at privacy@trustchain.example.com.
                </p>
              </section>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
