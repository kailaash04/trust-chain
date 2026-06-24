import api from "../lib/api";

// =======================
// REGISTER
// POST /api/auth/register
// =======================
export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
  role: "buyer" | "vendor";
}) => {
  const response = await api.post("/api/auth/register", data);
  return response.data;
};

// =======================
// LOGIN
// POST /api/auth/login
// =======================
export const loginUser = async (data: {
  email: string;
  password: string;
}) => {
  const response = await api.post("/api/auth/login", data);

  // backend returns token → store it
  if (response.data?.token) {
    localStorage.setItem("token", response.data.token);
  }

  return response.data;
};
export const getCurrentUser = async () => {
  const response = await api.get("/api/auth/me");
  return response.data;
};