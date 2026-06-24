import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft } from "lucide-react"

export default function CancellationRefundsPage() {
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Cancellation & Refunds Policy</h1>
          <p className="text-muted-foreground mb-8">Last updated: January 2025</p>

          <GlassCard className="prose prose-invert max-w-none">
            <div className="space-y-6 text-muted-foreground leading-relaxed">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">1. Order Cancellation Policy</h2>
                <p>
                  TrustChain allows order cancellations under specific conditions. A buyer may cancel an order at any time
                  before the vendor confirms shipment. Once shipment is confirmed, cancellation is only possible with
                  vendor consent.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">2. Cancellation Process</h2>
                <p>To cancel an order, follow these steps:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Navigate to your buyer dashboard and select the order</li>
                  <li>Click the "Request Cancellation" button</li>
                  <li>
                    If the vendor has not shipped, the cancellation will be processed within 24 hours and your escrow
                    funds will be released
                  </li>
                  <li>If the vendor has shipped, a cancellation request will be sent to the vendor for approval</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">3. Refund Eligibility</h2>
                <p>You are eligible for a refund if:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Order Not Shipped:</strong> If the vendor fails to confirm
                    shipment within 10 days of order placement
                  </li>
                  <li>
                    <strong className="text-foreground">Damaged Goods:</strong> If the delivered item is significantly
                    damaged or defective upon receipt
                  </li>
                  <li>
                    <strong className="text-foreground">Non-Delivery:</strong> If the order is not delivered within the
                    agreed timeline
                  </li>
                  <li>
                    <strong className="text-foreground">Incorrect Item:</strong> If the wrong item is delivered or the
                    item does not match the product description
                  </li>
                  <li>
                    <strong className="text-foreground">Mutually Agreed Cancellation:</strong> If both buyer and vendor
                    agree to cancel the order
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">4. Refund Processing Timeline</h2>
                <p>
                  Approved refunds will be processed according to the following timeline:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Direct Cancellation (No Shipment):</strong> 24 hours
                  </li>
                  <li>
                    <strong className="text-foreground">Return Processing:</strong> 3-5 business days after we receive
                    and verify the returned item
                  </li>
                  <li>
                    <strong className="text-foreground">Blockchain Settlement:</strong> Refunds are settled on-chain
                    which may take additional time depending on network congestion
                  </li>
                  <li>
                    <strong className="text-foreground">Wallet Transfer:</strong> After blockchain confirmation, funds
                    will be transferred to your registered wallet
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">5. Return Shipping</h2>
                <p>
                  For refund claims due to damaged or incorrect items:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Return Address:</strong> Contact support to get the return
                    shipping address for your specific order
                  </li>
                  <li>
                    <strong className="text-foreground">Return Shipping Cost:</strong> For defective/damaged items, the
                    vendor covers return shipping. For change of mind returns, the buyer may cover return costs.
                  </li>
                  <li>
                    <strong className="text-foreground">Return Tracking:</strong> Provide tracking information for all
                    returns to ensure proper handling
                  </li>
                  <li>
                    <strong className="text-foreground">Item Condition:</strong> Returned items must be in reasonable
                    condition with original packaging when possible
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">6. Dispute Resolution</h2>
                <p>
                  If you disagree with a refund decision, you can:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Submit Evidence:</strong> Provide photographic or video evidence
                    of the issue within 7 days of receipt
                  </li>
                  <li>
                    <strong className="text-foreground">Escalate to Arbitration:</strong> Request escalation to our
                    arbitration panel for independent review
                  </li>
                  <li>
                    <strong className="text-foreground">Response Time:</strong> Our team will review and respond within 5
                    business days
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">7. Non-Refundable Items</h2>
                <p>
                  The following items are generally non-refundable unless defective or damaged:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Perishable items that have expired</li>
                  <li>Items purchased as final sale (marked on product listing)</li>
                  <li>Digital goods or downloadable content (unless corrupted)</li>
                  <li>Custom or made-to-order items (unless they don't meet specifications)</li>
                  <li>Items that show signs of misuse or damage caused by the buyer</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">8. Partial Refunds</h2>
                <p>
                  Partial refunds may be issued when:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Only part of a bulk order is defective or missing</li>
                  <li>The customer bears partial responsibility for an issue</li>
                  <li>The item has been partially used without cause for return</li>
                </ul>
                <p>
                  All partial refund decisions will be clearly explained with supporting documentation.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">9. Vendor Cancellation Policy</h2>
                <p>
                  Vendors may cancel orders only under the following circumstances:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Force Majeure: Events beyond reasonable control (natural disasters, government action, etc.)</li>
                  <li>Out of Stock: If an item becomes unexpectedly unavailable</li>
                  <li>Buyer Request: If the buyer specifically requests cancellation</li>
                </ul>
                <p>
                  Unauthorized cancellations will result in penalties to the vendor's TrustScore and potential account suspension.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">10. Impact on TrustScore</h2>
                <p>
                  Cancellations and refunds may affect your TrustScore:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Justified Cancellations:</strong> Minimal impact if cancellation
                    is due to vendor or platform failure
                  </li>
                  <li>
                    <strong className="text-foreground">Buyer-Initiated Cancellations:</strong> May reduce TrustScore by a
                    small amount
                  </li>
                  <li>
                    <strong className="text-foreground">Vendor Cancellations:</strong> Will significantly impact vendor
                    TrustScore
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">11. Contact Us</h2>
                <p>
                  For questions about cancellations or refunds, please contact our support team at{" "}
                  <Link href="/contact-us" className="text-primary hover:underline">
                    support@trustchain.com
                  </Link>
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">12. Policy Changes</h2>
                <p>
                  TrustChain reserves the right to modify this cancellation and refund policy at any time. Changes will
                  be announced on the platform, and continued use implies acceptance of the updated terms.
                </p>
              </section>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
