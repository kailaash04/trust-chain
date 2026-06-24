export async function uploadKycDocument(
  file: File,
  description: string
) {
  const token = localStorage.getItem("token")
  if (!token) throw new Error("Not authenticated")

  const formData = new FormData()
  formData.append("file", file)
  formData.append("type", description) // 🔥 MATCH BACKEND

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/kyc/upload`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`, // 🔥 REQUIRED
      },
      body: formData,
    }
  )

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data?.msg || data?.error || "KYC upload failed")
  }

  return data
}


export async function getMyKyc() {
  const token = localStorage.getItem("token")
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/kyc/me`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data?.msg || "Failed to fetch KYC")
  }

  return data
}
