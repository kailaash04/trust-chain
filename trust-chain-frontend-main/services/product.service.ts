import api from "@/lib/api"

// ================= PRODUCTS =================

// ✅ GET vendor products
export const getMyProducts = () => {
  return api.get("/api/products/my")
}

// ✅ CREATE product
export const createProduct = (data: {
  name: string
  description: string
  price: number
  stock: number
  category: string
}) => {
  return api.post("/api/products", data)
}

// ✅ UPDATE product (price, stock, category, active, etc.)
export const updateProduct = (id: string, data: any) => {
  return api.put(`/api/products/${id}`, data)
}

// ✅ DELETE product
export const deleteProduct = (id: string) => {
  return api.delete(`/api/products/${id}`)
}

// ================= IMAGES =================

// ✅ UPLOAD image
export const uploadProductImage = (id: string, file: File) => {
  const form = new FormData()
  form.append("image", file)

  return api.post(`/api/products/${id}/images`, form, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  })
}

// ✅ REPLACE image
export async function replaceProductImage(
  productId: string,
  oldCid: string,
  image: File
) {
  const token = localStorage.getItem("token")
  if (!token) throw new Error("Not authenticated")

  const formData = new FormData()
  formData.append("image", image)

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/products/${productId}/images/${oldCid}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  )

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data?.msg || "Image update failed")
  }

  return data
}


// ✅ DELETE image
export const deleteProductImage = (id: string, cid: string) => {
  return api.delete(`/api/products/${id}/images/${cid}`)
}


export async function getMarketplaceProducts() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/products`
  )

  if (!res.ok) {
    throw new Error("Failed to load marketplace products")
  }

  return res.json()
}

export async function getProductById(id: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}`
  )

  if (!res.ok) {
    throw new Error("Product not found")
  }

  return res.json()
}
