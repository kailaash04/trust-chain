import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Shield, ArrowLeft, Mail, Phone, MapPin } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export default function ContactUsPage() {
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
          <p className="text-muted-foreground mb-12">
            Have questions or need assistance? Get in touch with our team.
          </p>

          {/* Contact Methods */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <GlassCard className="p-6">
              <div className="flex items-start gap-4">
                <Mail className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold mb-2">Email Support</h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    Reach out to us via email for detailed inquiries
                  </p>
                  <a href="mailto:support@trustchain.com" className="text-primary hover:underline text-sm font-medium">
                    joelsundarsingh2005@gmail.com
                  </a>
                  <br />
                  <a href="mailto:hello@trustchain.com" className="text-primary hover:underline text-sm font-medium">
                    janakiramankeerthivelan1021@gmail.com
                  </a>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-start gap-4">
                <Phone className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold mb-2">Phone Support</h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    Call us during business hours for immediate assistance
                  </p>
                  <a href="tel:+918778728680" className="text-primary hover:underline text-sm font-medium">
                    +91-8778728680
                  </a>
                  <br />
                  <a href="tel:+917604913189" className="text-primary hover:underline text-sm font-medium">
                    +91-7604913189
                  </a>
                  <p className="text-xs text-muted-foreground mt-2">
                    Monday - Friday: 9 AM - 6 PM IST
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Contact Form */}
          <GlassCard className="p-8 mb-12">
            <h2 className="text-2xl font-semibold mb-6">Send us a Message</h2>
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    Full Name
                  </label>
                  <Input
                    id="name"
                    placeholder="Your full name"
                    className="w-full"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium mb-2">
                  Subject
                </label>
                <Input
                  id="subject"
                  placeholder="How can we help?"
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium mb-2">
                  Category
                </label>
                <select id="category" className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm">
                  <option value="">Select a category</option>
                  <option value="general">General Inquiry</option>
                  <option value="support">Technical Support</option>
                  <option value="billing">Billing & Payments</option>
                  <option value="complaint">Complaint</option>
                  <option value="partnership">Partnership Opportunity</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Message
                </label>
                <Textarea
                  id="message"
                  placeholder="Please provide details about your inquiry..."
                  className="w-full min-h-[150px]"
                />
              </div>

              <div>
                <label htmlFor="orderid" className="block text-sm font-medium mb-2">
                  Order ID (if applicable)
                </label>
                <Input
                  id="orderid"
                  placeholder="Enter your order ID if this is order-related"
                  className="w-full"
                />
              </div>

              <Button className="w-full md:w-auto">Send Message</Button>
            </form>
          </GlassCard>

          {/* FAQ Section */}
          <GlassCard className="p-8 mb-12">
            <h2 className="text-2xl font-semibold mb-6">Frequently Asked Questions</h2>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-foreground mb-2">What are your support hours?</h3>
                <p className="text-muted-foreground">
                  We provide support Monday through Friday, 9 AM to 6 PM IST. For urgent issues, you can reach out via
                  email and we'll respond within 24 hours.
                </p>
              </div>
              <div className="border-t border-border pt-6">
                <h3 className="font-semibold text-foreground mb-2">How quickly will I get a response?</h3>
                <p className="text-muted-foreground">
                  <strong>Email:</strong> Usually within 24 hours
                  <br />
                  <strong>Phone:</strong> Immediate during business hours
                  <br />
                  <strong>Chat:</strong> Response within 2-4 hours during business hours
                </p>
              </div>
              <div className="border-t border-border pt-6">
                <h3 className="font-semibold text-foreground mb-2">
                  Where can I track my order?
                </h3>
                <p className="text-muted-foreground">
                  You can track your order directly from your buyer dashboard. Log in to your TrustChain account and
                  navigate to "My Orders" to see real-time tracking information.
                </p>
              </div>
              <div className="border-t border-border pt-6">
                <h3 className="font-semibold text-foreground mb-2">How do I report a problem with an order?</h3>
                <p className="text-muted-foreground">
                  You can report issues directly from the order details page, or contact us using this form with your
                  order ID. Our team will investigate and help resolve the issue.
                </p>
              </div>
              <div className="border-t border-border pt-6">
                <h3 className="font-semibold text-foreground mb-2">Can I change my registered business details?</h3>
                <p className="text-muted-foreground">
                  Yes, you can update most details from your profile settings. For changes to registered business name
                  or GST number, please contact support with proper documentation.
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Other Support Resources */}
          <GlassCard className="p-8">
            <h2 className="text-2xl font-semibold mb-4">Other Resources</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Link href="/faq" className="text-primary hover:underline flex items-center gap-2">
                <span>→</span> Visit our FAQ page
              </Link>
              <Link href="/how-it-works" className="text-primary hover:underline flex items-center gap-2">
                <span>→</span> How TrustChain works
              </Link>
              <Link href="/privacy" className="text-primary hover:underline flex items-center gap-2">
                <span>→</span> Privacy Policy
              </Link>
              <Link href="/terms" className="text-primary hover:underline flex items-center gap-2">
                <span>→</span> Terms & Conditions
              </Link>
              <Link href="/cancellation-refunds" className="text-primary hover:underline flex items-center gap-2">
                <span>→</span> Cancellation & Refunds
              </Link>
              <Link href="/shipping" className="text-primary hover:underline flex items-center gap-2">
                <span>→</span> Shipping Policy
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
