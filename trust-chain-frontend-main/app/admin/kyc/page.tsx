"use client"

import { GlassCard } from "@/components/GlassCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Check, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useEffect, useState } from "react"
import { getUsersPendingKyc, approveKyc, rejectKyc } from "@/services/adminKyc.service"

export default function AdminKycPage() {
  const [pendingKyc, setPendingKyc] = useState<any[]>([])
  const [expandedKyc, setExpandedKyc] = useState<string | null>(null)
  const [bankDialogOpen, setBankDialogOpen] = useState(false)
  const [bankDialogData, setBankDialogData] = useState<any>(null)

  useEffect(() => {
    getUsersPendingKyc().then(setPendingKyc).catch(console.error)
  }, [])

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Pending KYC Approvals</h1>
          <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500">{pendingKyc.length} Pending</Badge>
        </div>
        <GlassCard>
          <div className="grid grid-cols-1 gap-4">
            {pendingKyc.map((kyc, index) => {
              const hasDocument = Boolean(kyc.documentUrl)
              return (
                <div key={kyc.userId} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-card rounded-lg border border-border">
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg md:text-xl">{kyc.name} <span className="text-sm text-muted-foreground">(KYC-{String(index + 1).padStart(3, "0")})</span></h4>
                    <p className="text-sm text-muted-foreground">{kyc.email}</p>
                    {hasDocument && (
                      <p className="text-xs text-muted-foreground mt-1">Document: {kyc.documentType} • Submitted: {new Date(kyc.submittedAt).toLocaleDateString("en-IN")}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                    <div className="relative w-full sm:w-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full sm:w-auto"
                        disabled={!hasDocument}
                        onClick={() => {
                          if (!hasDocument) return
                          setExpandedKyc((e) => (e === kyc.userId ? null : kyc.userId))
                        }}
                      >
                        <Eye className="w-4 h-4 mr-2" />Review
                      </Button>

                      {expandedKyc === kyc.userId && (
                        <div className="absolute right-0 mt-2 md:mt-0 w-full md:w-max z-20">
                          <div className="flex items-center gap-2 p-3 rounded-lg backdrop-blur-xl border" style={{ background: 'linear-gradient(90deg, rgba(30,215,96,0.04), rgba(11,15,14,0.6))', borderColor: 'rgba(30,215,96,0.12)', boxShadow: '0 8px 30px rgba(30,215,96,0.06)' }}>
                            <Button
                              size="sm"
                              className="flex items-center gap-2 px-3 py-2 border border-[rgba(30,215,96,0.14)] hover:scale-105 transition-transform"
                              onClick={() => { if (!hasDocument) return; window.open(kyc.documentUrl, '_blank') }}
                            >
                              Documents
                            </Button>

                            <Button
                              size="sm"
                              className="flex items-center gap-2 px-3 py-2"
                              onClick={async () => {
                                try {
                                  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
                                  const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
                                  const res = await fetch(`${apiUrl}/api/admin/kyc/profile/${kyc.userId}`,
                                    {
                                      headers: {
                                        'Authorization': token ? `Bearer ${token}` : '',
                                      },
                                    }
                                  );
                                  if (!res.ok) throw new Error('Failed to fetch bank details');
                                  const data = await res.json();
                                  // Merge all relevant details for dialog
                                  setBankDialogData({
                                    ...data.bankDetails,
                                    ...data,
                                  });
                                  setBankDialogOpen(true);
                                } catch (err) {
                                  setBankDialogData(null);
                                  setBankDialogOpen(true);
                                }
                              }}
                            >
                              Bank Details
                            </Button>

                            {/* <div className="ml-2 text-xs text-muted-foreground">Quick actions</div> */}
                          </div>
                        </div>
                      )}
                    </div>

                    <Button size="sm" className="w-full sm:w-auto" disabled={!hasDocument} onClick={async () => { if (!hasDocument) return; await approveKyc(kyc.userId); setPendingKyc((p) => p.filter((x) => x.userId !== kyc.userId)) }}>
                      <Check className="w-4 h-4 mr-2" />Approve
                    </Button>

                    <Button size="sm" className="w-full sm:w-auto" variant="outline" disabled={!hasDocument} onClick={async () => { if (!hasDocument) return; await rejectKyc(kyc.userId); setPendingKyc((p) => p.filter((x) => x.userId !== kyc.userId)) }}>
                      <X className="w-4 h-4 mr-2" />Reject
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>
        {/* Bank Details Dialog */}

        <Dialog open={bankDialogOpen} onOpenChange={setBankDialogOpen}>
          <DialogContent className="max-w-5xl w-full bg-[rgba(10,12,11,0.85)] backdrop-blur-lg border border-[rgba(30,215,96,0.12)] shadow-[0_20px_60px_rgba(30,215,96,0.06)] p-2 md:p-8 overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle className="text-2xl mb-2" style={{ color: 'var(--primary)' }}>Bank Details</DialogTitle>
            </DialogHeader>
            <div className="w-full max-w-2xl mx-auto flex flex-col gap-0">
              {bankDialogData ? (
                <>
                  {/* Bank Details Section */}
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-primary mb-2">Bank Details</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Account Name</p>
                        <p className="font-semibold text-base break-words">{bankDialogData.accountHolderName || bankDialogData.accountName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Account Number</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-mono font-semibold break-all">{bankDialogData.accountNumber}</p>
                          <Button size="sm" variant="outline" onClick={() => navigator.clipboard?.writeText(bankDialogData.accountNumber)}>Copy</Button>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">IFSC</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-mono font-semibold break-all">{bankDialogData.ifscCode || bankDialogData.ifsc}</p>
                          <Button size="sm" variant="outline" onClick={() => navigator.clipboard?.writeText(bankDialogData.ifscCode || bankDialogData.ifsc)}>Copy</Button>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Bank Name</p>
                        <p className="font-semibold break-words">{bankDialogData.bankName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Branch</p>
                        <p className="font-semibold break-words">{bankDialogData.branchName || bankDialogData.branch || '—'}</p>
                      </div>
                    </div>
                  </div>
                  <hr className="my-2 border-[rgba(30,215,96,0.12)]" />
                  {/* User Details Section */}
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-primary mb-2">User & KYC Details</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {bankDialogData.name && (
                        <div>
                          <p className="text-xs text-muted-foreground">Name</p>
                          <p className="font-semibold break-words">{bankDialogData.name}</p>
                        </div>
                      )}
                      {bankDialogData.email && (
                        <div>
                          <p className="text-xs text-muted-foreground">Email</p>
                          <p className="font-mono font-semibold break-all">{bankDialogData.email}</p>
                        </div>
                      )}
                      {bankDialogData.kycStatus && (
                        <div>
                          <p className="text-xs text-muted-foreground">KYC Status</p>
                          <p className="font-semibold break-words">{bankDialogData.kycStatus}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <hr className="my-2 border-[rgba(30,215,96,0.12)]" />
                  {/* Business Profile Section */}
                  {bankDialogData.businessProfile && (
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-primary mb-2">Business Profile</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Company Name</p>
                          <p className="font-semibold break-words">{bankDialogData.businessProfile.companyName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Business Type</p>
                          <p className="font-semibold break-words">{bankDialogData.businessProfile.businessType}</p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-xs text-muted-foreground">Address</p>
                          <p className="font-mono text-xs break-words">{bankDialogData.businessProfile.addressLine1}</p>
                          <p className="font-mono text-xs break-words">{bankDialogData.businessProfile.addressLine2}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">City/State/Pin</p>
                          <p className="font-mono text-xs break-words">{bankDialogData.businessProfile.city}, {bankDialogData.businessProfile.state} - {bankDialogData.businessProfile.pin}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">GST Number</p>
                          <p className="font-mono text-xs break-words">{bankDialogData.businessProfile.gstNumber}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  {/* Trust Scores Section */}
                  {bankDialogData.trustScores && (
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-primary mb-2">Trust Scores</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Buyer</p>
                          <p className="font-mono text-base font-semibold">{bankDialogData.trustScores.buyer}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Vendor</p>
                          <p className="font-mono text-base font-semibold">{bankDialogData.trustScores.vendor}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Overall</p>
                          <p className="font-mono text-base font-semibold">{bankDialogData.trustScores.overall}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="mt-4">
                    <Button onClick={() => { setBankDialogOpen(false); setExpandedKyc(null) }} className="w-full md:w-auto">Close</Button>
                  </div>
                </>
              ) : (
                <div className="col-span-1 md:col-span-2 text-sm text-muted-foreground">No bank details available for this user.</div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        
      </div>
    </div>
  )
}