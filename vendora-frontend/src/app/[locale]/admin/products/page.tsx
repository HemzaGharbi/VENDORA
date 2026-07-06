"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { productsApi, Product, variantApi } from "@/lib/products";
import api from "@/lib/api";
import Image from "next/image";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
}

interface VariantInput {
  size: string;
  color: string;
  stock: number;
}

export default function AdminProductsPage() {
  const t = useTranslations("admin");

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

  const [variants, setVariants] = useState<VariantInput[]>([]);
  const [variantSize, setVariantSize] = useState("");
  const [variantColor, setVariantColor] = useState("");
  const [variantStock, setVariantStock] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prods, cats] = await Promise.all([
          productsApi.findAll(),
          api.get("/category"),
        ]);
        setProducts(prods.products);
        setCategories(cats.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  }, []);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice("");
    setStock("");
    setCategoryId("");
    setType("UNISEX");
    setImages([]);
    setVariants([]);
    setVariantSize("");
    setVariantColor("");
    setVariantStock("");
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
    setImages([]);
    setVariants(
      product.variants?.map((v) => ({
        size: v.size,
        color: v.color,
        stock: v.stock,
      })) ?? [],
    );
    setShowForm(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files ?? []);
    const combined = [...images, ...newFiles];
    if (combined.length > 3) {
      toast.error("Maximum 3 images");
      setImages(combined.slice(0, 3));
    } else {
      setImages(combined);
    }
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const addVariant = () => {
    if (!variantSize || !variantColor || !variantStock) {
      toast.error("Please fill all variant fields");
      return;
    }
    const exists = variants.find(
      (v) => v.size === variantSize && v.color === variantColor,
    );
    if (exists) {
      toast.error("Variant already added");
      return;
    }
    setVariants([
      ...variants,
      { size: variantSize, color: variantColor, stock: Number(variantStock) },
    ]);
    setVariantSize("");
    setVariantColor("");
    setVariantStock("");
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
      images.forEach((img) => formData.append("images", img));

      let productId = editingProduct?.id;

      if (editingProduct) {
        await api.patch(`/products/${editingProduct.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Product updated");
      } else {
        const res = await api.post("/products", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        productId = res.data.id as string;
        toast.success("Product added");
      }

      // ✅ استبدل كل الـ variants دفعة واحدة
      if (productId) {
        await variantApi.replaceAll(productId, variants);
      }

      const prods = await productsApi.findAll();
      setProducts(prods.products);
      resetForm();
    } catch {
      toast.error("Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id)); // ✅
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
        <h1 className="text-3xl font-bold text-amber-400">{t("products")}</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-amber-400 text-black px-4 py-2 rounded-xl font-semibold hover:bg-amber-300 transition"
        >
          <Plus size={18} />
          {t("addProduct")}
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                {editingProduct ? t("editProduct") : t("addProduct")}
              </h2>
              <button onClick={resetForm}>
                <X size={20} className="text-zinc-400 hover:text-white" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  {t("title")}
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-1">
                    {t("price")}
                  </label>
                  <input
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    type="number"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1">
                    {t("stock")} (no variants)
                  </label>
                  <input
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    type="number"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  {t("category")}
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  {t("type")}
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                >
                  <option value="MEN">Men</option>
                  <option value="WOMEN">Women</option>
                  <option value="KIDS">Kids</option>
                  <option value="UNISEX">Unisex</option>
                </select>
              </div>

              {/* Images */}
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  {t("image")} (Max 3)
                  {editingProduct && (
                    <span className="text-zinc-500 ml-1">
                      — leave empty to keep current
                    </span>
                  )}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  disabled={images.length >= 3}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-sm text-white disabled:opacity-50"
                />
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

              {/* Variants Section */}
              <div className="border border-zinc-700 rounded-xl p-4">
                <h3 className="font-semibold text-zinc-300 mb-3">
                  Variants (Size + Color + Stock)
                </h3>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <input
                    value={variantSize}
                    onChange={(e) => setVariantSize(e.target.value)}
                    placeholder="Size (S, M...)"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                  <input
                    value={variantColor}
                    onChange={(e) => setVariantColor(e.target.value)}
                    placeholder="Color (Red...)"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                  <input
                    value={variantStock}
                    onChange={(e) => setVariantStock(e.target.value)}
                    type="number"
                    placeholder="Stock"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
                <button
                  onClick={addVariant}
                  type="button"
                  className="text-sm bg-zinc-700 hover:bg-zinc-600 text-white px-4 py-2 rounded-lg transition mb-3"
                >
                  + Add Variant
                </button>
                {variants.length > 0 && (
                  <div className="space-y-2">
                    {variants.map((v, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between bg-zinc-800 px-3 py-2 rounded-lg text-sm text-zinc-300"
                      >
                        <span>
                          {v.size} • {v.color} • Stock: {v.stock}
                        </span>
                        <button
                          onClick={() =>
                            setVariants(variants.filter((_, idx) => idx !== i))
                          }
                          className="text-red-400 hover:text-red-300"
                        >
                          ✕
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
                  {submitting ? "..." : t("save")}
                </button>
                <button
                  onClick={resetForm}
                  className="flex-1 bg-zinc-800 text-white py-2 rounded-xl font-semibold hover:bg-zinc-700 transition"
                >
                  {t("cancel")}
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
              <th className="text-left p-4 text-zinc-400 text-sm">
                {t("image")}
              </th>
              <th className="text-left p-4 text-zinc-400 text-sm">
                {t("title")}
              </th>
              <th className="text-left p-4 text-zinc-400 text-sm">
                {t("price")}
              </th>
              <th className="text-left p-4 text-zinc-400 text-sm">
                {t("stock")}
              </th>
              <th className="text-left p-4 text-zinc-400 text-sm">Variants</th>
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
                <td className="p-4 text-zinc-400 text-xs">
                  {product.variants?.length > 0
                    ? `${product.variants.length} variants`
                    : "No variants"}
                </td>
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
