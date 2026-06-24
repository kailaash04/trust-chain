import axios from "axios"

const api = axios.create({
  baseURL: "https://2r4lp9rw-5000.inc1.devtunnels.ms", // backend URL
  withCredentials: true,
})

// =======================
// REQUEST INTERCEPTOR
// Attach JWT token automatically
// =======================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token")

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

// =======================
// RESPONSE INTERCEPTOR
// Auto logout on token expiry / tampering
// =======================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status

    if (status === 401) {
      // 🔥 Token expired / invalid / tampered
      localStorage.removeItem("token")

      /**
       * Decide redirect based on current route
       * Admin pages → /login
       * User pages → /login
       */
      if (typeof window !== "undefined") {
        const isAdminRoute = window.location.pathname.startsWith("/admin")

        // Hard redirect to fully reset app state
        window.location.href = "/login"
      }
    }

    return Promise.reject(error)
  }
)

export default api
