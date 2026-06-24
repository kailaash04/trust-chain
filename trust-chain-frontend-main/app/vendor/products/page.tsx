"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  replaceProductImage,
} from "@/services/product.service"
import { useAuth } from "@/context/AuthContext"
import { DashboardLayout } from "@/components/DashboardLayout"
import { GlassCard } from "@/components/GlassCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Plus, Trash2, ToggleLeft, ToggleRight, Pencil } from "lucide-react"
import { toast } from "sonner"

/* ================== CATEGORY OPTIONS ================== */
const CATEGORY_OPTIONS = [
  "Electronics",
  "Cereals & Grains",
  "Agriculture",
  "Fruits & Vegetables",
  "Textiles",
  "Machinery",
  "Construction Materials",
  "Chemicals",
  "Other",
]

const selectClass =
  "px-3 py-2 rounded-lg bg-black/60 text-green-400 border border-green-500/30 focus:outline-none focus:ring-2 focus:ring-green-500"

const optionClass = "bg-[#0b0f0e] text-green-300"

export default function VendorProductsPage() {
 const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()

  const [products, setProducts] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)

  const [image, setImage] = useState<File | null>(null)
  const [editImage, setEditImage] = useState<File | null>(null)

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
  })

  const isKycApproved = user?.kyc?.status === "verified"
const kycStatus = user?.kyc?.status // "verified" | "pending" | "rejected"
  /* ---------------- AUTH + ROLE ---------------- */
  useEffect(() => {
  // wait for auth hydration
  if (loading) return

  // not logged in
  if (!isAuthenticated) {
    router.replace("/login")
    return
  }

  // wrong role
  if (user?.activeRole !== "vendor") {
    router.replace("/dashboard")
    return
  }

  // valid vendor → load data
  loadProducts()
}, [loading, isAuthenticated, user])

  const loadProducts = async () => {
    const res = await getMyProducts()
    setProducts(res.data)
  }

  /* ---------------- ADD PRODUCT ---------------- */
  const handleAddProduct = async () => {
    if (!form.category) {
      toast.error("Please select a category")
      return
    }

    try {
      setSubmitting(true)

      const res = await createProduct({
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      })

      if (image) {
        await uploadProductImage(res.data._id, image)
      }

      toast.success("Product created")
      setOpen(false)
      setForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
      })
      setImage(null)
      loadProducts()
    } catch {
      toast.error("Failed to create product")
    } finally {
      setSubmitting(false)
    }
  }

  /* ---------------- EDIT PRODUCT ---------------- */
  const handleEdit = async () => {
    if (!selectedProduct) return
    if (!form.category) {
      toast.error("Please select a category")
      return
    }

    try {
     setSubmitting(true)

      await updateProduct(selectedProduct._id, {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      })

      if (editImage && selectedProduct.images?.[0]) {
        await replaceProductImage(
          selectedProduct._id,
          selectedProduct.images[0],
          editImage
        )
      }

      toast.success("Product updated")
      setEditOpen(false)
      setSelectedProduct(null)
      setEditImage(null)
      loadProducts()
    } catch {
      toast.error("Failed to update product")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    await deleteProduct(id)
    toast.success("Product deleted")
    loadProducts()
  }

  const toggleActive = async (p: any) => {
    await updateProduct(p._id, { active: !p.active })
    toast.success(p.active ? "Marked Unavailable" : "Marked Available")
    loadProducts()
  }

  if (!user) return null

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">My Products</h1>

          <Dialog open={open} onOpenChange={setOpen}>
            {kycStatus !== "verified" && (
  <p className="mt-2 text-sm text-yellow-400">
    {kycStatus === "pending" &&
      "Your KYC is under review. Please wait until verification is completed to add products."}

    {kycStatus === "rejected" &&
      "Your KYC was rejected. Please update your details and get it approved to add products."} 
  </p>
)}
            <DialogTrigger asChild>
              <Button disabled={!isKycApproved}>
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Product</DialogTitle>
              </DialogHeader>

              <div className="space-y-3">
                <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <Input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                <Input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />

                {/* CATEGORY DROPDOWN */}
                <select
  aria-label="Product category"
  className={selectClass}
  value={form.category}
  onChange={(e) => setForm({ ...form, category: e.target.value })}
>
                  <option value="" className={optionClass}>Select Category</option>
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c} className={optionClass}>{c}</option>
                  ))}
                </select>

                <Input type="file" onChange={(e) => setImage(e.target.files?.[0] || null)} />
              </div>

              <DialogFooter>
                <Button onClick={handleAddProduct} disabled={submitting}>
                  {submitting ? "Adding..." : "Add Product"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* PRODUCTS LIST */}
        {products.map((p) => (
          <GlassCard key={p._id}>
            <div className="flex gap-6">
              <div className="relative w-40 h-40">
                <Image
                  src={p.images?.[0] ? `https://gateway.pinata.cloud/ipfs/${p.images[0]}` : "/placeholder.svg"}
                  alt={p.name}
                  fill
                  className="object-cover rounded-lg"
                />
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-semibold">{p.name}</h3>
                <p className="text-muted-foreground">{p.description}</p>

                <div className="flex gap-6 mt-3">
                  <p>₹{p.price}</p>
                  <p>{p.stock} units</p>
                  <p className={p.active ? "text-green-400" : "text-red-400"}>
                    {p.active ? "Available" : "Unavailable"}
                  </p>
                </div>

                <div className="flex gap-3 mt-4">
                  <Button size="sm" variant="outline" onClick={() => {
                    setSelectedProduct(p)
                    setForm({
                      name: p.name,
                      description: p.description,
                      price: p.price,
                      stock: p.stock,
                      category: p.category,
                    })
                    setEditOpen(true)
                  }}>
                    <Pencil className="w-4 h-4 mr-1" /> Edit
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        {p.active ? "Mark Unavailable" : "Mark Available"}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirm action?</AlertDialogTitle>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => toggleActive(p)}>Confirm</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline" className="text-red-400">
                        <Trash2 className="w-4 h-4 mr-1" /> Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this product?</AlertDialogTitle>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(p._id)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}

        {/* EDIT DIALOG */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>

            <div className="space-y-3">
              <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <Input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <Input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />

              <select
  aria-label="Edit product category"
  className={selectClass}
  value={form.category}
  onChange={(e) => setForm({ ...form, category: e.target.value })}
>
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c} className={optionClass}>{c}</option>
                ))}
              </select>

              <Input type="file" onChange={(e) => setEditImage(e.target.files?.[0] || null)} />
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button onClick={handleEdit} disabled={submitting}>
                {submitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
