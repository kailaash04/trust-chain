import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft } from "lucide-react"

export default function ShippingPage() {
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Shipping Policy</h1>
          <p className="text-muted-foreground mb-8">Last updated: January 2025</p>

          <GlassCard className="prose prose-invert max-w-none">
            <div className="space-y-6 text-muted-foreground leading-relaxed">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">1. Shipping Overview</h2>
                <p>
                  TrustChain facilitates B2B transactions between businesses. Shipping arrangements are made between the
                  buyer and vendor based on the product specifications and delivery requirements listed in each product
                  listing. Our platform provides tracking and verification mechanisms to ensure secure delivery.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">2. Shipping Responsibility</h2>
                <p>
                  <strong className="text-foreground">Vendor Responsibility:</strong> The vendor is responsible for:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Shipping the correct item(s) as specified in the order</li>
                  <li>Ensuring items are properly packaged to prevent damage in transit</li>
                  <li>Arranging shipping through a reliable carrier with tracking capability</li>
                  <li>Confirming shipment within the agreed timeframe (typically 3-5 business days)</li>
                  <li>Providing accurate tracking information to the buyer</li>
                </ul>
                <p className="mt-4">
                  <strong className="text-foreground">Buyer Responsibility:</strong> The buyer is responsible for:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Providing accurate delivery address information</li>
                  <li>Ensuring someone is available to receive the shipment</li>
                  <li>Inspecting the package upon receipt for damage or discrepancies</li>
                  <li>Reporting any issues within 24 hours of receipt</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">3. Shipping Timelines</h2>
                <p>
                  Shipping timelines vary based on the location and item specifications:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Order Confirmation:</strong> Vendor must confirm the order
                    within 24-48 hours
                  </li>
                  <li>
                    <strong className="text-foreground">Shipment Confirmation:</strong> Vendor must ship within 3-5
                    business days (or as agreed)
                  </li>
                  <li>
                    <strong className="text-foreground">Delivery Timeframe:</strong> Typically 5-15 business days within
                    India, or as specified in the listing
                  </li>
                  <li>
                    <strong className="text-foreground">International Shipping:</strong> 15-45 business days depending
                    on destination country
                  </li>
                  <li>
                    <strong className="text-foreground">Custom Orders:</strong> Extended timelines as agreed between
                    parties
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">4. Shipping Costs</h2>
                <p>
                  Shipping costs are determined as follows:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Buyer Paid:</strong> Shipping cost is added to the order total
                    and paid by the buyer
                  </li>
                  <li>
                    <strong className="text-foreground">Vendor Paid:</strong> Vendor covers all shipping costs
                  </li>
                  <li>
                    <strong className="text-foreground">Free Shipping:</strong> Applicable for qualifying orders as
                    specified in the product listing
                  </li>
                  <li>
                    <strong className="text-foreground">Flat Rate:</strong> Fixed shipping rate for all orders from a
                    vendor
                  </li>
                  <li>
                    <strong className="text-foreground">Weight-Based:</strong> Shipping calculated based on package
                    weight and destination
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">5. Tracking & Transparency</h2>
                <p>
                  All shipments must be tracked:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Tracking Number:</strong> Vendor must provide a valid tracking
                    number within 24 hours of shipment
                  </li>
                  <li>
                    <strong className="text-foreground">Real-Time Updates:</strong> Buyers can track their order status
                    on the TrustChain platform
                  </li>
                  <li>
                    <strong className="text-foreground">Carrier Integration:</strong> Platform integrates with major
                    logistics providers for automatic status updates
                  </li>
                  <li>
                    <strong className="text-foreground">Delivery Proof:</strong> Vendor must upload delivery
                    confirmation and buyer signature (when applicable)
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">6. Shipping to Different Locations</h2>
                <p>
                  <strong className="text-foreground">Domestic Shipping (India):</strong>
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Standard delivery: 5-10 business days</li>
                  <li>Express delivery: 2-5 business days (where available)</li>
                  <li>Applicable to all business addresses registered on the platform</li>
                </ul>
                <p className="mt-4">
                  <strong className="text-foreground">International Shipping:</strong>
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Available only from vendors with international certification</li>
                  <li>Timelines: 15-45 business days depending on destination</li>
                  <li>Includes customs documentation and handling</li>
                  <li>Import duties and taxes: Buyer's responsibility (if applicable)</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">7. Special Handling & Packaging</h2>
                <p>
                  For sensitive or fragile items:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Fragile Items:</strong> Must be marked clearly and packaged
                    with appropriate protection
                  </li>
                  <li>
                    <strong className="text-foreground">Temperature-Sensitive:</strong> Appropriate insulation and cool
                    packs for perishables
                  </li>
                  <li>
                    <strong className="text-foreground">High-Value Items:</strong> Signature on delivery required and
                    insurance recommended
                  </li>
                  <li>
                    <strong className="text-foreground">Hazardous Materials:</strong> Must comply with all relevant
                    regulations and carrier requirements
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">8. Delayed Shipments</h2>
                <p>
                  If a shipment is delayed:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Notification:</strong> Vendor must notify buyer if shipment will
                    be delayed
                  </li>
                  <li>
                    <strong className="text-foreground">Extension Period:</strong> Grace period of 5 additional business
                    days is provided for delays
                  </li>
                  <li>
                    <strong className="text-foreground">Cancellation Option:</strong> Buyer can request cancellation if
                    shipment exceeds the agreed timeline by 10+ days
                  </li>
                  <li>
                    <strong className="text-foreground">TrustScore Impact:</strong> Repeated delays negatively impact
                    vendor's TrustScore
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">9. Damaged or Lost Shipments</h2>
                <p>
                  In case of damage or loss during transit:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Documentation:</strong> Buyer must document damage with
                    photographs immediately
                  </li>
                  <li>
                    <strong className="text-foreground">Carrier Claim:</strong> Vendor is responsible for filing claims
                    with the shipping carrier
                  </li>
                  <li>
                    <strong className="text-foreground">Insurance:</strong> Vendors are encouraged to purchase shipping
                    insurance for high-value items
                  </li>
                  <li>
                    <strong className="text-foreground">Resolution:</strong> Full refund or replacement as agreed
                    between parties
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">10. Return Shipping</h2>
                <p>
                  For returns and refunds:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Return Label:</strong> Vendor provides return shipping label for
                    qualifying returns
                  </li>
                  <li>
                    <strong className="text-foreground">Prepaid Returns:</strong> Prepaid return shipping for defective
                    or incorrect items
                  </li>
                  <li>
                    <strong className="text-foreground">Return Deadline:</strong> Items must be returned within 10-30
                    days as specified
                  </li>
                  <li>
                    <strong className="text-foreground">Inspection:</strong> Upon return, items will be inspected for
                    condition
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">11. Escrow & Delivery Confirmation</h2>
                <p>
                  Our escrow system works with shipping as follows:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Escrow Holds Funds:</strong> Payment is held in escrow until
                    delivery is confirmed
                  </li>
                  <li>
                    <strong className="text-foreground">Delivery Confirmation:</strong> Buyer must confirm receipt and
                    satisfaction
                  </li>
                  <li>
                    <strong className="text-foreground">Auto-Release:</strong> Funds are automatically released 5 days
                    after delivery unless disputed
                  </li>
                  <li>
                    <strong className="text-foreground">Dispute Period:</strong> 5-day window for buyer to raise
                    concerns before automatic release
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">12. Address Changes</h2>
                <p>
                  Changes to delivery address:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-foreground">Before Shipment:</strong> Address can be changed if vendor has
                    not yet shipped
                  </li>
                  <li>
                    <strong className="text-foreground">After Shipment:</strong> Coordinate with vendor to update
                    delivery address with carrier
                  </li>
                  <li>
                    <strong className="text-foreground">Responsibility:</strong> Additional costs for address changes
                    after shipment may apply
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">13. Contact Support</h2>
                <p>
                  For shipping-related issues, contact our support team at{" "}
                  <Link href="/contact-us" className="text-primary hover:underline">
                    support@trustchain.com
                  </Link>
                </p>
              </section>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
