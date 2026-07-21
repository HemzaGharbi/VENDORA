"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { productsApi, Product, variantApi } from "@/lib/products";
import { useAuthStore } from "@/store/auth.store";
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

  const [variants, setVariants] = useState<VariantInput[]>([]);

  const [variantSizes, setVariantSizes] = useState<string[]>([]);
  const [variantColors, setVariantColors] = useState<string[]>([]);

  const [customSizeInput, setCustomSizeInput] = useState("");
  const [customColorInput, setCustomColorInput] = useState("");
  const [variantStock, setVariantStock] = useState("");

  const [availableSizes, setAvailableSizes] = useState([
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "3XL",
    "37",
    "37.5",
    "38",
    "38.5",
    "39",
    "39.5",
    "40",
    "40.5",
    "41",
    "41.5",
    "42",
    "42.5",
    "43",
    "43.5",
    "44",
  ]);

  const [presetColors, setPresetColors] = useState([
    "Black",
    "White",
    "Gray",
    "Red",
    "Blue",
    "Green",
    "Yellow",
    "Navy",
    "Beige",
  ]);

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
    setVariants([]);
    setVariantSizes([]);
    setVariantColors([]);
    setCustomSizeInput("");
    setCustomColorInput("");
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

  const addCustomSize = () => {
    const trimmed = customSizeInput.trim().toUpperCase();
    if (!trimmed) return;

    if (!availableSizes.includes(trimmed)) {
      setAvailableSizes([...availableSizes, trimmed]);
    }
    if (!variantSizes.includes(trimmed)) {
      setVariantSizes([...variantSizes, trimmed]);
    }
    setCustomSizeInput("");
  };

  const addCustomColor = () => {
    const trimmed = customColorInput.trim();
    if (!trimmed) return;

    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);

    if (!presetColors.includes(formatted)) {
      setPresetColors([...presetColors, formatted]);
    }
    if (!variantColors.includes(formatted)) {
      setVariantColors([...variantColors, formatted]);
    }
    setCustomColorInput("");
  };

  const addBulkVariants = () => {
    if (variantSizes.length === 0) {
      toast.error("Please select or add at least one size");
      return;
    }
    if (variantColors.length === 0) {
      toast.error("Please select or add at least one color");
      return;
    }
    if (!variantStock) {
      toast.error("Please specify the stock count");
      return;
    }

    const newVariants = [...variants];
    let addedCount = 0;

    variantSizes.forEach((size) => {
      variantColors.forEach((color) => {
        const exists = newVariants.some(
          (v) => v.size === size && v.color === color,
        );

        if (!exists) {
          newVariants.push({
            size,
            color,
            stock: Number(variantStock),
          });
          addedCount++;
        }
      });
    });

    if (addedCount === 0) {
      toast.error("All selected combinations already exist");
      return;
    }

    setVariants(newVariants);
    toast.success(`Generated ${addedCount} variant options!`);

    setVariantSizes([]);
    setVariantColors([]);
    setVariantStock("");
    setCustomSizeInput("");
    setCustomColorInput("");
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

      if (productId) {
        await variantApi.replaceAll(productId, variants);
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
              <h2 className="text-xl font-bold text-white">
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
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  type="number"
                  placeholder="Price"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                <input
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  type="number"
                  placeholder="General Default Stock"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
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

              {/* Images */}
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  Images (Max 3)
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

              {/* Custom Multi-Select Dynamic Generator */}
              <div className="border border-zinc-800 bg-zinc-950 rounded-xl p-4 space-y-4">
                <h3 className="font-semibold text-amber-400 text-sm">
                  Bulk Variant Generator (with Custom Overrides)
                </h3>

                {/* 1. Dynamic Sizes Area */}
                <div>
                  <span className="block text-xs text-zinc-400 mb-1.5 font-medium">
                    1. Select Sizes ({variantSizes.length} selected)
                  </span>
                  <div className="grid grid-cols-5 gap-1.5 max-h-28 overflow-y-auto pr-1 mb-2">
                    {availableSizes.map((sz) => {
                      const isChecked = variantSizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            if (isChecked) {
                              setVariantSizes(
                                variantSizes.filter((s) => s !== sz),
                              );
                            } else {
                              setVariantSizes([...variantSizes, sz]);
                            }
                          }}
                          className={`py-1 px-1.5 rounded text-xs font-semibold border transition text-center ${
                            isChecked
                              ? "bg-amber-400 text-black border-amber-400"
                              : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:border-zinc-500"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>

                  {/* Size Dynamic Addition Field */}
                  <div className="flex gap-2">
                    <input
                      value={customSizeInput}
                      onChange={(e) => setCustomSizeInput(e.target.value)}
                      placeholder="Size missing? Type it here (e.g. 46, XXL...)"
                      className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400 flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomSize();
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={addCustomSize}
                      className="bg-zinc-700 hover:bg-zinc-600 text-white text-xs px-3 py-1 rounded-lg"
                    >
                      + Size
                    </button>
                  </div>
                </div>

                {/* 2. Dynamic Colors Area */}
                <div>
                  <span className="block text-xs text-zinc-400 mb-1.5 font-medium">
                    2. Select Colors ({variantColors.length} selected)
                  </span>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {presetColors.map((col) => {
                      const isChecked = variantColors.includes(col);
                      return (
                        <button
                          key={col}
                          type="button"
                          onClick={() => {
                            if (isChecked) {
                              setVariantColors(
                                variantColors.filter((c) => c !== col),
                              );
                            } else {
                              setVariantColors([...variantColors, col]);
                            }
                          }}
                          className={`py-1 px-2.5 rounded-full text-xs font-medium border transition ${
                            isChecked
                              ? "bg-amber-400 text-black border-amber-400"
                              : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:border-zinc-500"
                          }`}
                        >
                          {col}
                        </button>
                      );
                    })}
                  </div>

                  {/* Color Dynamic Addition Field */}
                  <div className="flex gap-2">
                    <input
                      value={customColorInput}
                      onChange={(e) => setCustomColorInput(e.target.value)}
                      placeholder="Color missing? Type it here (e.g. Purple...)"
                      className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400 flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomColor();
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={addCustomColor}
                      className="bg-zinc-700 hover:bg-zinc-600 text-white text-xs px-3 py-1 rounded-lg"
                    >
                      + Color
                    </button>
                  </div>
                </div>

                {/* 3. Action Execution Bar */}
                <div className="grid grid-cols-2 gap-3 items-end">
                  <div>
                    <span className="block text-xs text-zinc-400 mb-1.5 font-medium">
                      3. Stock Quantity
                    </span>
                    <input
                      value={variantStock}
                      onChange={(e) => setVariantStock(e.target.value)}
                      type="number"
                      placeholder="Stock amount"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  </div>
                  <button
                    onClick={addBulkVariants}
                    type="button"
                    className="bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-bold py-2 px-4 rounded-lg h-[38px] transition"
                  >
                    ⚡ Generate Combinations
                  </button>
                </div>

                {/* Live Matrix Generated List Output */}
                {variants.length > 0 && (
                  <div className="border-t border-zinc-800 pt-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-semibold text-zinc-400">
                        Total Custom Target Variants ({variants.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setVariants([])}
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Clear Matrix
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                      {variants.map((v, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between bg-zinc-800/60 px-2 py-1.5 rounded text-xs text-zinc-300 border border-zinc-800/80"
                        >
                          <span className="truncate">
                            <b className="text-amber-400">{v.size}</b> •{" "}
                            {v.color} (qty: {v.stock})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setVariants(
                                variants.filter((_, idx) => idx !== i),
                              )
                            }
                            className="text-zinc-500 hover:text-red-400 ml-1"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 bg-amber-400 text-black py-2 rounded-xl font-semibold hover:bg-amber-300 transition disabled:opacity-50"
                >
                  {submitting ? "..." : "Save Product"}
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

      {/* Main Table Screen Layout */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-800">
              <th className="text-left p-4 text-zinc-400 text-sm">Image</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Title</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Price</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Stock</th>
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
                    {product.images?.[0] ? (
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
