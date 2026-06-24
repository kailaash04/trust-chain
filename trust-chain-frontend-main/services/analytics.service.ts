const API_URL = process.env.NEXT_PUBLIC_API_URL

function getAuthHeaders() {
  const token = localStorage.getItem("token")
  if (!token) throw new Error("Not authenticated")

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  }
}

/* ======================================================
   BUYER ANALYTICS
   GET /api/analytics/buyer
   ====================================================== */
export async function getBuyerAnalytics() {
  const res = await fetch(`${API_URL}/api/analytics/buyer`, {
    headers: getAuthHeaders(),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err?.error || "Failed to load buyer analytics")
  }

  return res.json()
}

/* ======================================================
   VENDOR ANALYTICS
   GET /api/analytics/vendor
   ====================================================== */
export async function getVendorAnalytics() {
  const res = await fetch(`${API_URL}/api/analytics/vendor`, {
    headers: getAuthHeaders(),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err?.error || "Failed to load vendor analytics")
  }

  return res.json()
}
