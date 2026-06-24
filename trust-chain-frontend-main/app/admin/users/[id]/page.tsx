"use client"


import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Mail, Phone, Shield, TrendingUp, Calendar, User, Building2, Landmark } from "lucide-react"

export default function AdminUserDetailsPage() {
  const { id } = useParams()
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return;
    const fetchProfile = async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const apiUrl = process.env.NEXT_PUBLIC_API_URL ;
        const res = await fetch(`${apiUrl}/api/admin/users/${id}/profile`, {
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
          },
        });
        if (!res.ok) throw new Error('Failed to fetch user profile');
        const data = await res.json();
        setUser(data);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-green-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-green-700 dark:text-green-300">Loading user details...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-green-700 dark:text-green-300 text-xl">User not found</div>
      </div>
    )
  }

  const InfoCard = ({ icon: Icon, label, value }: any) => (
    <div className="relative bg-card border border-green-200 dark:border-green-700 rounded-xl p-5 transition-all duration-300 shadow-sm">
      <div className="relative flex items-start gap-4">
        {Icon ? (
          <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
            <Icon className="w-5 h-5 text-green-600 dark:text-green-300" />
          </div>
        ) : null}
        <div className="flex-1 min-w-0">
          <div className="text-sm text-green-700 dark:text-green-300 mb-1">{label}</div>
          <div className="text-base font-medium text-foreground break-words">{value || "—"}</div>
        </div>
      </div>
    </div>
  )

  const StatBadge = ({ label, value }: any) => (
    <div className="bg-green-100 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg px-4 py-3">
      <div className="text-xs text-green-700 dark:text-green-300 mb-1">{label}</div>
      <div className="text-lg font-bold text-green-800 dark:text-green-200">{value}</div>
    </div>
  )

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <Button 
          variant="outline" 
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="bg-card border border-green-200 dark:border-green-700 rounded-2xl p-4 sm:p-8 shadow-md">
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-8 pb-6 border-b border-green-100 dark:border-green-800">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-2xl flex items-center justify-center shadow">
              <User className="w-10 h-10 text-green-700 dark:text-green-300" />
            </div>
            <div className="text-center sm:text-left">
              <h1 className="text-3xl font-bold text-green-800 dark:text-green-200">
                {user.name}
              </h1>
              <p className="text-green-700 dark:text-green-300 mt-1">User Profile Overview</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <InfoCard icon={Mail} label="Email Address" value={user.email} />
            <InfoCard icon={Phone} label="Phone Number" value={user.phone} />
            <InfoCard icon={Shield} label="KYC Status" value={user.kycStatus} />
          </div>

          {/* Business Details Section */}
          {user.businessDetails && (
            <div className="mb-8">
              <h3 className="text-lg font-bold text-primary mb-2 flex items-center gap-2"><Building2 className="w-5 h-5" /> Business Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoCard label="Company Name" value={user.businessDetails.companyName} />
                <InfoCard label="Business Type" value={user.businessDetails.businessType} />
                <InfoCard label="GST Number" value={user.businessDetails.gstNumber} />
                {/* <InfoCard label="PAN Number" value={user.businessDetails.panNumber} />
                <InfoCard label="Registration Number" value={user.businessDetails.registrationNumber} />
                <InfoCard label="Business Email" value={user.businessDetails.businessEmail} />
                <InfoCard label="Business Phone" value={user.businessDetails.businessPhone} />
                <InfoCard label="Website" value={user.businessDetails.website} />
                <InfoCard label="Years in Operation" value={user.businessDetails.yearsInOperation} /> */}
                <div className="sm:col-span-2">
                  <InfoCard label="Address" value={
                    [user.businessDetails.addressLine1, user.businessDetails.addressLine2, `${user.businessDetails.city}, ${user.businessDetails.state} - ${user.businessDetails.pin}`].filter(Boolean).join(', ')
                  } />
                </div>
              </div>
            </div>
          )}

          {/* Bank Details Section */}
          {user.bankDetails && (
            <div className="mb-4">
              <h3 className="text-lg font-bold text-primary mb-2 flex items-center gap-2"><Landmark className="w-5 h-5" /> Bank Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoCard label="Bank Name" value={user.bankDetails.bankName} />
                <InfoCard label="Account Holder Name" value={user.bankDetails.accountHolderName} />
                <InfoCard label="Account Number" value={user.bankDetails.accountNumber} />
                <InfoCard label="IFSC Code" value={user.bankDetails.ifscCode} />
                <InfoCard label="Branch Name" value={user.bankDetails.branchName} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
