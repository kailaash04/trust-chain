"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useCallback } from "react"
import { getMyProfile, updateMyProfile , verifyProfilePassword} from "@/services/profile.service"
import { useMode } from "@/context/ModeContext"

function BusinessDetailsContent() {
  const router = useRouter()
  const params = useSearchParams()
  const mode = params.get("mode") // view | add | edit
  const { currentMode } = useMode()
  const [profile, setProfile] = useState<any>(null)
  const [password, setPassword] = useState("")
  const [verified, setVerified] = useState(false)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [showWrongPopup, setShowWrongPopup] = useState(false)
  const [form, setForm] = useState<any>({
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
  const [currentStep, setCurrentStep] = useState<number>(1)
  const [confirmChecked, setConfirmChecked] = useState(false)
  const [showView, setShowView] = useState(false)

  const nextStep = useCallback(() => setCurrentStep((s) => Math.min(4, s + 1)), [])
  const prevStep = useCallback(() => setCurrentStep((s) => Math.max(1, s - 1)), [])
  
  useEffect(() => {
  if (currentMode !== "vendor") {
    router.push("/profile")
  }
}, [currentMode])


  useEffect(() => {
    // on small screens, ensure step header and content are visible when changing steps
    const header = document.getElementById('step-header')
    if (header) {
      header.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
    // also scroll to top of the card for mobile
    if (window.innerWidth < 640) {
      window.scrollTo({ top: Math.max(0, header ? header.getBoundingClientRect().top + window.scrollY - 80 : 0), behavior: 'smooth' })
    }
  }, [currentStep])

  useEffect(() => {
    const load = async () => {
      const data = await getMyProfile()
      setProfile(data.user)

      if (data.user.profile) {
        setForm({
          companyName: data.user.profile.companyName || "",
          businessType: data.user.profile.businessType || "",
          addressLine1: data.user.profile.addressLine1 || "",
          addressLine2: data.user.profile.addressLine2 || "",
          city: data.user.profile.city || "",
          state: data.user.profile.state || "",
          pin: data.user.profile.pin || "",
          gstNumber: data.user.profile.gstNumber || "",

          // ✅ BANK FROM NESTED OBJECT
          bankName: data.user.profile.bank?.bankName || "",
          accountHolderName: data.user.profile.bank?.accountHolderName || "",
          accountNumber: data.user.profile.bank?.accountNumber || "",
          ifscCode: data.user.profile.bank?.ifscCode || "",
          branchName: data.user.profile.bank?.branchName || "",
        })
      }
    }

    load()
  }, [])

  /* 🔐 PASSWORD VERIFY */
  const verifyPassword = async () => {
    try {
      await verifyProfilePassword(password)
      setShowWrongPopup(false)
      setVerified(true)
    } catch {
      setShowWrongPopup(true)
    }
  }

  /* 💾 SAVE */
  const saveDetails = async () => {
    await updateMyProfile({
      profile: {
        companyName: form.companyName,
        businessType: form.businessType,
        addressLine1: form.addressLine1,
        addressLine2: form.addressLine2,
        city: form.city,
        state: form.state,
        pin: form.pin,
        gstNumber: form.gstNumber,

        // ✅ BANK NESTED
        bank: {
          bankName: form.bankName,
          accountHolderName: form.accountHolderName,
          accountNumber: form.accountNumber,
          ifscCode: form.ifscCode,
          branchName: form.branchName,
        }
      },
    })

    setShowSuccessPopup(true)
  }

  if (!verified) {
    return (
      <DashboardLayout>
        <GlassCard className="max-w-md mx-auto mt-20 space-y-4">

          <h3 className="text-xl font-semibold">
            Confirm Password
          </h3>

          <Input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <Button onClick={verifyPassword}>
            Verify
          </Button>

          <Button
            variant="ghost"
            onClick={() => router.push("/profile")}
          >
            Cancel
          </Button>

        </GlassCard>
      </DashboardLayout>
    )
  }

  const readOnly = mode === "view"

  return (
    <DashboardLayout>
      <GlassCard className="space-y-6 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">

        <h2 className="text-2xl font-bold">
          Business & Bank Details
        </h2>

        {/* Stepper header */}
        <div id="step-header" className="flex items-center gap-4 mb-6 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {[
            { id: 1, label: 'Business' },
            { id: 2, label: 'Bank' },
            { id: 3, label: 'Review' },
            { id: 4, label: 'Confirm' },
          ].map((s) => (
            <div key={s.id} className="flex items-center gap-3 min-w-[110px]">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                  currentStep === s.id ? 'bg-green-500 text-white' : currentStep > s.id ? 'bg-green-200 text-green-700' : 'bg-muted text-muted-foreground'
                }`}
              >
                {s.id}
              </div>
              <div className={`text-sm ${currentStep === s.id ? 'font-semibold' : 'text-muted-foreground'}`}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Step Content */}
        {currentStep === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <Input disabled={readOnly} placeholder="Business Name"
              value={form.companyName ?? ''}
              onChange={e => setForm({...form, companyName: e.target.value})} />

            <div>
              <Label>Business Type</Label>

              <select
                aria-label="Business Type"
                disabled={readOnly}
                className="w-full rounded-lg bg-muted px-4 py-3 border border-border"
                value={form.businessType}
                onChange={(e) =>
                  setForm({ ...form, businessType: e.target.value })
                }
              >
                <option value="">Select business type</option>
                <option value="manufacturer">Manufacturer</option>
                <option value="wholesaler">Wholesaler</option>
                <option value="retailer">Retailer</option>
                <option value="distributor">Distributor</option>
                <option value="service">Service</option>
                <option value="other">Other</option>
              </select>
            </div>

            <Input disabled={readOnly} placeholder="Address Line 1"
              value={form.addressLine1 ?? ''}
              onChange={e => setForm({...form, addressLine1: e.target.value})} />

            <Input disabled={readOnly} placeholder="Address Line 2"
              value={form.addressLine2 ?? ''}
              onChange={e => setForm({...form, addressLine2: e.target.value})} />

            <Input disabled={readOnly} placeholder="City"
              value={form.city ?? ''}
              onChange={e => setForm({...form, city: e.target.value})} />

            <Input disabled={readOnly} placeholder="State"
              value={form.state ?? ''}
              onChange={e => setForm({...form, state: e.target.value})} />

            <Input disabled={readOnly} placeholder="PIN Code"
              value={form.pin ?? ''}
              onChange={e => setForm({...form, pin: e.target.value})} />

            <Input disabled={readOnly} placeholder="GST Number"
              value={form.gstNumber ?? ''}
              onChange={e => setForm({...form, gstNumber: e.target.value})} />
          </div>
        )}

        {currentStep === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <Input disabled={readOnly} placeholder="Bank Name"
              value={form.bankName ?? ''}
              onChange={e => setForm({...form, bankName: e.target.value})} />

            <Input disabled={readOnly} placeholder="Account Holder Name"
              value={form.accountHolderName ?? ''}
              onChange={e => setForm({...form, accountHolderName: e.target.value})} />

            <Input disabled={readOnly} placeholder="Account Number"
              value={form.accountNumber ?? ''}
              onChange={e => setForm({...form, accountNumber: e.target.value})} />

            <Input disabled={readOnly} placeholder="IFSC Code"
              value={form.ifscCode ?? ''}
              onChange={e => setForm({...form, ifscCode: e.target.value})} />

            <Input disabled={readOnly} placeholder="Branch Name"
              value={form.branchName ?? ''}
              onChange={e => setForm({...form, branchName: e.target.value})} />
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-4">
            <h3 className="font-semibold">Review details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Business Name</p>
                <p className="font-medium">{form.companyName || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Business Type</p>
                <p className="font-medium">{form.businessType || '-'}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Address</p>
                <p className="font-medium">{[form.addressLine1, form.addressLine2].filter(Boolean).join(', ') || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">City / State / PIN</p>
                <p className="font-medium">{`${form.city || '-'} / ${form.state || '-'} / ${form.pin || '-'}`}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">GST Number</p>
                <p className="font-medium">{form.gstNumber || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Bank</p>
                <p className="font-medium">{form.bankName || '-'}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Account Holder</p>
                <p className="font-medium">{form.accountHolderName || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Account Number</p>
                <p className="font-medium">{form.accountNumber || '-'}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">IFSC</p>
                <p className="font-medium">{form.ifscCode || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Branch</p>
                <p className="font-medium">{form.branchName || '-'}</p>
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-4">
            <h3 className="font-semibold">Confirm & Save</h3>
            <p className="text-sm text-muted-foreground">Please confirm that the information below is correct. Once saved, changes will be applied to your profile.</p>

            <div className="border rounded-md p-4 bg-muted/30">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Business Name</p>
                  <p className="font-medium">{form.companyName || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Business Type</p>
                  <p className="font-medium">{form.businessType || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="font-medium">{[form.addressLine1, form.addressLine2].filter(Boolean).join(', ') || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">City / State / PIN</p>
                  <p className="font-medium">{`${form.city || '-'} / ${form.state || '-'} / ${form.pin || '-'}`}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">GST Number</p>
                  <p className="font-medium">{form.gstNumber || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Bank</p>
                  <p className="font-medium">{form.bankName || '-'}</p>
                </div>
              </div>
            </div>

            <label className="flex items-center gap-3">
              <input type="checkbox" checked={confirmChecked} onChange={(e) => setConfirmChecked(e.target.checked)} />
              <span>I confirm that these details are correct</span>
            </label>

            <div className="flex gap-3 justify-end">
              <Button
                disabled={!confirmChecked}
                onClick={async () => {
                  await saveDetails()
                }}
              >
                Confirm & Save
              </Button>
            </div>
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          {mode !== "view" ? (
            <div className="flex gap-2">
              <Button className="w-full sm:w-auto" onClick={() => setShowView(true)}>View</Button>
            </div>
          ) : (
            <div className="flex gap-2">
              {/* in view mode we don't need the 'View' button */}
            </div>
          )}

          <div className="flex-1 flex justify-end gap-2">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => prevStep()}
              disabled={currentStep === 1}
            >
              Back
            </Button>

            <Button className="w-full sm:w-auto" onClick={() => nextStep()} disabled={currentStep === 4}>Next</Button>

            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => router.push("/profile")}
            >
              {mode === 'view' ? 'Close' : 'Cancel'}
            </Button>
          </div>
        </div>

      </GlassCard>

      {/* Mobile sticky navigation */}
      <div className="sm:hidden fixed bottom-3 left-3 right-3 z-50">
        <div className="bg-background/90 backdrop-blur rounded-xl p-3 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => prevStep()} disabled={currentStep === 1}>Back</Button>
          {currentStep !== 4 ? (
            <Button className="flex-1" onClick={() => nextStep()} disabled={currentStep === 4}>Next</Button>
          ) : (
            <Button className="flex-1" onClick={async () => { if (confirmChecked) await saveDetails() }} disabled={!confirmChecked}>Confirm</Button>
          )}
        </div>
      </div>

      {showSuccessPopup && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="bg-background rounded-xl p-6 space-y-4 max-w-sm w-full text-center">

            <h3 className="text-lg font-semibold text-primary">
              Saved Successfully
            </h3>

            <p className="text-sm text-muted-foreground">
              Your business details have been saved.
            </p>

            <Button
              className="w-full"
              onClick={() => {
                setShowSuccessPopup(false)
                router.push("/profile")
              }}
            >
              OK
            </Button>

          </div>
        </div>
      )}
      {showWrongPopup && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="bg-background rounded-xl p-6 space-y-4 max-w-sm w-full text-center">

            <h3 className="text-lg font-semibold text-destructive">
              Wrong Password
            </h3>

            <p className="text-sm text-muted-foreground">
              Please re-enter the correct password
            </p>

            {/* 🔐 Re-enter password */}
            <Input
              type="password"
              placeholder="Re-enter password"
              value={password ?? ''}
              onChange={e => setPassword(e.target.value)}
            />

            <div className="flex gap-2">

              <Button
                className="flex-1"
                onClick={verifyPassword}
              >
                Try Again
              </Button>

              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowWrongPopup(false)}
              >
                Cancel
              </Button>

            </div>

          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      <Dialog open={showView} onOpenChange={setShowView}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>View Business Details</DialogTitle>
          </DialogHeader>

          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Business Name</p>
                <p className="font-medium">{form.companyName || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Business Type</p>
                <p className="font-medium">{form.businessType || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Address</p>
                <p className="font-medium">{[form.addressLine1, form.addressLine2].filter(Boolean).join(', ') || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">City / State / PIN</p>
                <p className="font-medium">{`${form.city || '-'} / ${form.state || '-'} / ${form.pin || '-'}`}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">GST Number</p>
                <p className="font-medium">{form.gstNumber || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Bank</p>
                <p className="font-medium">{form.bankName || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Account Holder</p>
                <p className="font-medium">{form.accountHolderName || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Account Number</p>
                <p className="font-medium">{form.accountNumber || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">IFSC</p>
                <p className="font-medium">{form.ifscCode || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Branch</p>
                <p className="font-medium">{form.branchName || '-'}</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowView(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


    </DashboardLayout>
  )
}

export default function BusinessDetailsPage() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <GlassCard className="max-w-md mx-auto mt-20 space-y-4">
          <p>Loading...</p>
        </GlassCard>
      </DashboardLayout>
    }>
      <BusinessDetailsContent />
    </Suspense>
  )
}