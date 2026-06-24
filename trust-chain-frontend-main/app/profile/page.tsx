"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { GlassCard } from "@/components/GlassCard"
import { TrustScoreRing } from "@/components/TrustScoreRing"
import { DashboardLayout } from "@/components/DashboardLayout"
import { useAuth } from "@/context/AuthContext"
import { VerifiedBadge } from "@/components/VerifiedBadge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  User,
  Mail,
  Shield,
  Copy,
  ExternalLink,
  Calendar,
  Award,
  CheckCircle,
  Edit,
  Save,
  X,
  Phone,
} from "lucide-react"

import { getMyProfile, updateMyProfile } from "@/services/profile.service"
import { getDashboardSummary } from "@/services/dashboard.service"
import { getUserTrust } from "@/services/trust.service"
import { uploadKycDocument } from "@/services/kyc.service"
import { useMode } from "@/context/ModeContext"
import { getTransactionSummary } from "@/services/transaction.service"

export default function ProfilePage() {
  const { isAuthenticated, loading, refreshUser } = useAuth()
  const router = useRouter()
  const { currentMode } = useMode()

  /* ---------------- STATE ---------------- */
  const [profile, setProfile] = useState<any>(null)
  const [summary, setSummary] = useState<any>(null)
  const [trust, setTrust] = useState<any>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [copiedAddress, setCopiedAddress] = useState(false)

  // ✅ KYC STATES
  const [kycFile, setKycFile] = useState<File | null>(null)
  const [kycDescription, setKycDescription] = useState("")
  const [uploadingKyc, setUploadingKyc] = useState(false)


  // 🔐 Secure business card
const [showBusinessCard, setShowBusinessCard] = useState(false)
const [passwordConfirm, setPasswordConfirm] = useState("")
const [passwordVerified, setPasswordVerified] = useState(false)
const [verifyingPassword, setVerifyingPassword] = useState(false)

// 📋 Business profile fields
const [business, setBusiness] = useState({
  companyName: "",
  businessType: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pin: "",
  gstNumber: "",

  bankName: "",
  accountHolderName: "",
  accountNumber: "",
  ifscCode: "",
  branchName: "",
})
  /* ---------------- LOAD PROFILE ---------------- */
  useEffect(() => {
  if (loading) return

  if (!isAuthenticated) {
    router.push("/login")
    return
  }

  if (!currentMode) return   // wait until mode is ready

  const load = async () => {
    const profileRes = await getMyProfile()

    const txSummary = await getTransactionSummary(currentMode)

    const trustData = await getUserTrust(profileRes.user._id)

    setProfile(profileRes.user)
    setName(profileRes.user.name || "")
    setPhone(profileRes.user.phone || "")
    setSummary(txSummary)
    setTrust(trustData)
  }

  load()
}, [loading, isAuthenticated, currentMode])

  if (loading || !profile || !summary || !trust) return null

  /* ---------------- HELPERS ---------------- */
  const memberSince = new Date(profile.createdAt).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  })

  const hasUploadedKyc = Boolean(profile.kycProofHash)
  const isVerified = profile.kycStatus === "verified"
  const isRejected = profile.kycStatus === "rejected"
  const canUploadKyc = !hasUploadedKyc || isRejected

  const copyBlockchainAddress = () => {
    if (!profile.kycProofHash) return
    navigator.clipboard.writeText(profile.kycProofHash)
    setCopiedAddress(true)
    setTimeout(() => setCopiedAddress(false), 2000)
  }

  /* ---------------- PROFILE SAVE ---------------- */
  const handleSave = async () => {
    await updateMyProfile({ name, phone })
    await refreshUser()
    const data = await getMyProfile()
    setProfile(data.user)
    setIsEditing(false)
  }

  const handleCancel = async () => {
    const data = await getMyProfile()
    setProfile(data.user)
    setName(data.user.name || "")
    setPhone(data.user.phone || "")
    setIsEditing(false)
  }

  /* ---------------- KYC UPLOAD ---------------- */
  const handleKycUpload = async () => {
    if (!kycFile) return
    try {
      setUploadingKyc(true)
      await uploadKycDocument(kycFile, kycDescription)
      await refreshUser()
      const data = await getMyProfile()
      setProfile(data.user)
      setKycFile(null)
      setKycDescription("")
    } finally {
      setUploadingKyc(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* PROFILE CARD */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="lg:col-span-2">

            {/* PERSONAL INFO */}
            <div className="flex items-start justify-between mb-6">
              <h3 className="text-xl font-semibold">Personal Information</h3>
              {!isEditing ? (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  <Edit className="w-4 h-4 mr-2" /> Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-2" /> Cancel
                  </Button>
                  <Button size="sm" onClick={handleSave}>
                    <Save className="w-4 h-4 mr-2" /> Save
                  </Button>
                </div>
              )}
            </div>

            {/* DETAILS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label>Full Name</Label>
                {isEditing ? (
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                ) : (
                  <p className="font-semibold">{profile.name}</p>
                )}
              </div>

              <div>
                <Label>Email</Label>
                <p className="font-semibold">{profile.email}</p>
              </div>

              <div>
                <Label>Phone</Label>
                {isEditing ? (
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                ) : (
                  <p className="font-semibold">{phone || "Not provided"}</p>
                )}
              </div>

              <div>
                <Label>User ID</Label>
                <p className="font-mono text-sm text-muted-foreground">{profile._id}</p>
              </div>

              <div>
                <Label>Member Since</Label>
                <p className="font-semibold">{memberSince}</p>
              </div>
            </div>

            {/* BLOCKCHAIN PROOF */}
            <div className="pt-6 border-t border-border mt-6">
              <Label>Blockchain Proof (KYC)</Label>
              <div className="flex gap-2 mt-2">
                <code className="flex-1 bg-muted px-4 py-3 rounded-lg text-sm">
                  {profile.kycProofHash || "Not available"}
                </code>
                {profile.kycProofHash && (
                  <Button variant="outline" size="icon" onClick={copyBlockchainAddress}>
                    {copiedAddress ? (
                      <CheckCircle className="w-4 h-4 text-primary" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                )}
              </div>
            </div>

            {/* KYC VERIFICATION */}
            <div className="pt-6 border-t border-border space-y-4">
              <div className="flex justify-between">
                <div>
                  <Label className="flex gap-2">
                    <Award className="w-4 h-4" /> KYC Verification
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Upload identity document
                  </p>
                </div>

                {isVerified ? (
                  <VerifiedBadge verified showText />
                ) : isRejected ? (
                  <Badge className="bg-destructive/10 text-destructive">
                    Rejected
                  </Badge>
                ) : (
                  <Badge className="bg-yellow-500/10 text-yellow-500">
                    Pending
                  </Badge>
                )}
              </div>

              {canUploadKyc ? (
  <div className="space-y-3">
    <Input
      placeholder="Document description"
      value={kycDescription}
      onChange={(e) => setKycDescription(e.target.value)}
    />
    <Input
      type="file"
      accept="image/*,.pdf"
      onChange={(e) => setKycFile(e.target.files?.[0] || null)}
    />
    <Button
      disabled={!kycFile || uploadingKyc}
      onClick={handleKycUpload}
    >
      {uploadingKyc ? "Uploading..." : "Upload KYC Document"}
    </Button>

    {/* 🔴 REJECTED MESSAGE */}
    {isRejected && (
      <p className="text-sm text-destructive">
        KYC rejected. Please upload a valid and clear identity proof.
      </p>
    )}
  </div>
) : (
  <>
    {/* 🟡 PENDING MESSAGE */}
    {!isVerified && (
      <p className="text-sm text-muted-foreground">
        KYC submitted. Awaiting admin review.
      </p>
    )}

    {/* 🟢 VERIFIED MESSAGE */}
    {isVerified && (
      <p className="text-sm text-primary">
        KYC verified successfully. Your identity is now trusted on TrustChain.
      </p>
    )}
  </>
)}

            </div>
          </GlassCard>


          {/* TRUST SCORE CARD (CLEANER, NO OVAL SHAPE) */}
          <GlassCard className="glow-green flex flex-col items-center justify-center py-8 px-4 sm:py-10 sm:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 w-full">
              {/* TrustScore Ring 1 */}
              <div className="flex flex-col items-center w-full sm:w-1/2">
                <div className="flex items-center justify-center mb-2">
                  <TrustScoreRing score={trust.overallTrustScore} size="sm" />
                </div>
                <div className="mt-2 text-center">
                  <span className="block text-xs font-semibold text-green-400 tracking-widest uppercase mb-1">TrustScore</span>
                  <span className="block text-lg font-bold text-primary mb-1">Overall</span>
                  <span className="block text-xs text-muted-foreground">Reflects your reputation across all roles</span>
                </div>
              </div>
              {/* Divider */}
              <div className="hidden sm:block border-l border-green-900/40 h-24 mx-2"></div>
              <div className="block sm:hidden border-t border-green-900/40 w-full my-4"></div>
              {/* TrustScore Ring 2 */}
              <div className="flex flex-col items-center w-full sm:w-1/2">
                <div className="flex items-center justify-center mb-2">
                  <TrustScoreRing
                    score={currentMode === "buyer" ? trust.buyerTrustScore : trust.vendorTrustScore}
                    size="sm"
                  />
                </div>
                <div className="mt-2 text-center">
                  <span className="block text-xs font-semibold text-green-400 tracking-widest uppercase mb-1">TrustScore</span>
                  <span className="block text-lg font-bold text-primary mb-1">{currentMode === "buyer" ? "Buyer" : "Vendor"}</span>
                  <span className="block text-xs text-muted-foreground">
                    {currentMode === "buyer"
                      ? "Your trust as a buyer"
                      : "Your trust as a vendor"}
                  </span>
                </div>
              </div>
            </div>
            {/* Analytics Button */}
            <Button
              variant="outline"
              className="w-full mt-8 font-semibold tracking-wide border-green-500/40 hover:border-green-400"
              onClick={() => router.push("/analytics")}
            >
              View Analytics
            </Button>
          </GlassCard>
        </div>

        {/* Stats Overview */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
  <GlassCard>
    <div className="text-center">
      <p className="text-sm text-muted-foreground mb-2">
        Total Transactions
      </p>
      <p className="text-4xl font-bold text-primary">
        {summary.totalTransactions}
        
      </p>
      
    </div>
  </GlassCard>

  <GlassCard>
    <div className="text-center">
      <p className="text-sm text text-foreground mb-2">
        Completed
      </p>
      <p className="text-4xl font-bold text-primary">
        {summary.completedTransactions}
      </p>
      <p className="text-xs text-muted-foreground mt-2">
        {summary.totalTransactions > 0
          ? Math.round(
              (summary.completedTransactions /
                summary.totalTransactions) *
                100
            )
          : 0}
        % success rate
      </p>
    </div>
  </GlassCard>

  <GlassCard>
    <div className="text-center">
      <p className="text-sm text-muted-foreground mb-2">
        Total Volume
      </p>
      <p className="text-4xl font-bold text-primary">
        ₹{(summary.totalVolume / 1000).toFixed(0)}K
      </p>
    </div>
  </GlassCard>
</div>

{currentMode === "vendor" && (
  <GlassCard>
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-xl font-semibold">Business Details</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {profile.profile?.companyName || "No business added yet"}
        </p>
      </div>

      <div className="flex gap-2">
        {profile.profile?.companyName && (
          <Button
            variant="outline"
            size="icon"
            onClick={() =>
              router.push("/profile/business-details?mode=view")
            }
          >
            👁
          </Button>
        )}

        {!profile.profile?.companyName && (
          <Button
            onClick={() =>
              router.push("/profile/business-details?mode=add")
            }
          >
            Add Details
          </Button>
        )}
      </div>
    </div>
  </GlassCard>
)}
</div>
    </DashboardLayout>
  )
}
