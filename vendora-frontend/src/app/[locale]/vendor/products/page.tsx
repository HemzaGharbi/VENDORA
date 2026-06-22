"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { productsApi, Product } from "@/lib/products";
import { useAuthStore } from "@/store/auth.store";
import api from "@/lib/api";
import Image from "next/image";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
}

export default function VendorProductsPage() {
  const t = useTranslations("vendor");
  const { user } = useAuthStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [type, setType] = useState("UNISEX");
  const [images, setImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prods, cats] = await Promise.all([
          productsApi.findAll(),
          api.get("/category"),
        ]);
        const myProducts = prods.products.filter(
          (p: Product & { vendorId?: string }) => p.vendorId === user?.id,
        );
        setProducts(myProducts);
        setCategories(cats.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  }, [user?.id]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice("");
    setStock("");
    setCategoryId("");
    setType("UNISEX");
    setImages([]);
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setTitle(product.title);
    setDescription(product.description);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setCategoryId(product.categoryId);
    setType(product.type);
    setImages([]); // ✅ مفيش صور جديدة لحد ما المستخدم يختار
    setShowForm(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files ?? []);
    const combined = [...images, ...newFiles];

    if (combined.length > 3) {
      toast.error("You can upload a maximum of 3 images");
      setImages(combined.slice(0, 3));
    } else {
      setImages(combined);
    }
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("stock", stock);
      formData.append("categoryId", categoryId);
      formData.append("type", type);

      // ✅ بس لو فيه صور جديدة مختارة، بعتها للسيرفر
      if (images.length > 0) {
        images.forEach((img) => formData.append("images", img));
      }

      if (editingProduct) {
        await api.patch(`/products/${editingProduct.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Product updated");
      } else {
        await api.post("/products", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Product added");
      }

      const prods = await productsApi.findAll();
      const myProducts = prods.products.filter(
        (p: Product & { vendorId?: string }) => p.vendorId === user?.id,
      );
      setProducts(myProducts);
      resetForm();
    } catch {
      toast.error("Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-amber-400">{t("myProducts")}</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-amber-400 text-black px-4 py-2 rounded-xl font-semibold hover:bg-amber-300 transition"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {editingProduct ? "Edit Product" : "Add Product"}
              </h2>
              <button onClick={resetForm}>
                <X size={20} className="text-zinc-400 hover:text-white" />
              </button>
            </div>

            <div className="space-y-4">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  type="number"
                  placeholder="Price"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                <input
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  type="number"
                  placeholder="Stock"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              >
                <option value="MEN">Men</option>
                <option value="WOMEN">Women</option>
                <option value="KIDS">Kids</option>
                <option value="UNISEX">Unisex</option>
              </select>

              {/* Images */}
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  Images (Max 3)
                  {editingProduct && (
                    <span className="text-zinc-500 ml-1">
                      — leave empty to keep current images
                    </span>
                  )}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  disabled={images.length >= 3}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-sm disabled:opacity-50"
                />

                {/* ✅ Preview الصور الحالية لو في تعديل ومفيش صور جديدة */}
                {images.length === 0 &&
                  editingProduct &&
                  editingProduct.images.length > 0 && (
                    <div className="flex gap-2 mt-3">
                      {editingProduct.images.map((img, index) => (
                        <div key={index} className="relative w-16 h-16">
                          <Image
                            src={img}
                            alt={`current-${index}`}
                            fill
                            sizes="64px"
                            className="object-cover rounded-lg border border-zinc-700"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                {/* ✅ Preview الصور الجديدة المختارة */}
                {images.length > 0 && (
                  <div className="flex gap-2 mt-3">
                    {images.map((img, index) => (
                      <div key={index} className="relative w-16 h-16">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={URL.createObjectURL(img)}
                          alt={`preview-${index}`}
                          className="w-16 h-16 object-cover rounded-lg border border-zinc-700"
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 bg-amber-400 text-black py-2 rounded-xl font-semibold hover:bg-amber-300 transition disabled:opacity-50"
                >
                  {submitting ? "..." : "Save"}
                </button>
                <button
                  onClick={resetForm}
                  className="flex-1 bg-zinc-800 text-white py-2 rounded-xl font-semibold hover:bg-zinc-700 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-800">
              <th className="text-left p-4 text-zinc-400 text-sm">Image</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Title</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Price</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Stock</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className="border-b border-zinc-800 hover:bg-zinc-800/50 transition"
              >
                <td className="p-4">
                  <div className="relative w-12 h-12 bg-zinc-800 rounded-lg overflow-hidden">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-zinc-600 text-xs">
                        N/A
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-4 text-zinc-100 font-medium">
                  {product.title}
                </td>
                <td className="p-4 text-amber-400 font-bold">
                  ${product.price}
                </td>
                <td className="p-4 text-zinc-300">{product.stock}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="text-zinc-400 hover:text-amber-400 transition"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-zinc-400 hover:text-red-400 transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
