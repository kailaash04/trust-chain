import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export default function FAQPage() {
  const faqs = [
    {
      category: "General",
      questions: [
        {
          q: "What is TrustChain?",
          a: "TrustChain is a blockchain-enabled supply chain trust platform designed for MSMEs. It provides escrow-secured payments, transparent transaction records, and ML-powered trust scoring to build confidence in B2B transactions.",
        },
        {
          q: "Who can use TrustChain?",
          a: "TrustChain is designed for Micro, Small, and Medium Enterprises (MSMEs) involved in supply chain operations, including buyers, vendors, and transporters dealing with agri-based products and other goods.",
        },
        {
          q: "Is TrustChain free to use?",
          a: "TrustChain charges a small transaction fee for escrow services. Account creation and browsing the marketplace are completely free. Contact us for detailed pricing information.",
        },
      ],
    },
    {
      category: "Escrow & Payments",
      questions: [
        {
          q: "How does the escrow system work?",
          a: "When you make a purchase, funds are locked in escrow until delivery is confirmed. Once the buyer confirms receipt and quality, funds are automatically released to the vendor. This protects both parties from fraud.",
        },
        {
          q: "What payment methods are supported?",
          a: "We support UPI, bank transfers, and digital wallets. All payments are processed through secure payment gateways and held in escrow until transaction completion.",
        },
        {
          q: "What happens in case of a dispute?",
          a: "If there's a dispute, both parties can submit evidence through the platform. Our admin team reviews the case and makes a fair decision based on transaction records, delivery proof, and communication history.",
        },
        {
          q: "How long does fund release take?",
          a: "Funds are released immediately after buyer confirmation. In case of no response, funds are auto-released after the agreed delivery period plus a grace period (typically 7 days).",
        },
      ],
    },
    {
      category: "TrustScore",
      questions: [
        {
          q: "What is TrustScore?",
          a: "TrustScore is an ML-powered reputation system that evaluates users based on delivery reliability, payment punctuality, dispute history, communication quality, and documentation accuracy. Scores range from 0-100.",
        },
        {
          q: "How is my TrustScore calculated?",
          a: "Your score is based on multiple factors: on-time deliveries, payment history, dispute resolution, response time, and document accuracy. The algorithm learns from your transaction patterns over time.",
        },
        {
          q: "Can I improve my TrustScore?",
          a: "Yes! Complete transactions successfully, deliver on time, maintain clear communication, upload accurate documents, and resolve any disputes professionally. Your score improves with consistent positive behavior.",
        },
      ],
    },
    {
      category: "Blockchain & Security",
      questions: [
        {
          q: "How is blockchain used in TrustChain?",
          a: "Every transaction is recorded on the Ethereum blockchain, creating an immutable, transparent record. This prevents data tampering and provides verifiable proof of all transactions.",
        },
        {
          q: "What is IPFS and how is it used?",
          a: "IPFS (InterPlanetary File System) is decentralized storage for documents like invoices, contracts, and delivery proofs. Files stored on IPFS are tamper-proof and permanently accessible.",
        },
        {
          q: "Is my data secure?",
          a: "Yes. We use industry-standard encryption, blockchain immutability, and secure authentication. Your sensitive business data is protected both on-chain and off-chain.",
        },
      ],
    },
    {
      category: "Marketplace",
      questions: [
        {
          q: "How do I list products as a vendor?",
          a: "Switch to Vendor mode using the toggle in your dashboard. Navigate to Product Management and click 'Add Product'. Fill in details, upload images, and set pricing. Products appear in the marketplace after admin approval.",
        },
        {
          q: "Can I negotiate prices?",
          a: "Currently, prices are fixed as listed by vendors. However, we're working on adding a quote request feature for bulk orders where buyers and vendors can negotiate directly.",
        },
        {
          q: "What product categories are supported?",
          a: "We primarily focus on agri-based grocery products including grains, cereals, vegetables, fruits, spices, pulses, and organic products. More categories are being added based on demand.",
        },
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
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Frequently Asked Questions</h1>
            <p className="text-xl text-muted-foreground">Find answers to common questions about TrustChain</p>
          </div>

          {/* FAQ Sections */}
          <div className="space-y-8">
            {faqs.map((category, index) => (
              <GlassCard key={index}>
                <h2 className="text-2xl font-semibold mb-6">{category.category}</h2>
                <Accordion type="single" collapsible className="space-y-4">
                  {category.questions.map((faq, idx) => (
                    <AccordionItem key={idx} value={`item-${index}-${idx}`} className="border-b border-border">
                      <AccordionTrigger className="text-left hover:text-primary">
                        <span className="font-medium">{faq.q}</span>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground leading-relaxed">{faq.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </GlassCard>
            ))}
          </div>

          {/* Contact Section */}
          <GlassCard className="mt-12 text-center">
            <h3 className="text-xl font-semibold mb-2">Still have questions?</h3>
            <p className="text-muted-foreground mb-4">Can't find what you're looking for? Contact our support team.</p>
            <Button>Contact Support</Button>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
