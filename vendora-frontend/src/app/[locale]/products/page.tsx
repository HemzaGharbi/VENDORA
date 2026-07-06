"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import { productsApi, Product, ProductType } from "@/lib/products";
import { useCart } from "@/hooks/useCart";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import WishlistButton from "@/components/WishlistButton";
import router from "next/router";

const TYPES: { label: string; value: ProductType | "ALL" }[] = [
  { label: "all", value: "ALL" },
  { label: "men", value: "MEN" },
  { label: "women", value: "WOMEN" },
  { label: "unisex", value: "UNISEX" },
  { label: "kids", value: "KIDS" },
];

export default function ProductsPage() {
  const t = useTranslations("products");
  const locale = useLocale();
  const { addToCart, addingId } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [activeType, setActiveType] = useState<ProductType | "ALL">("ALL");
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";
  const [searchQuery, setSearchQuery] = useState(urlSearch);

  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async (search?: string, type?: string) => {
    try {
      setLoading(true);
      const data = await productsApi.findAll(search, type);
      setProducts(data.products);
    } catch (error) {
      console.error(error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchProducts(searchQuery, activeType);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, activeType, fetchProducts]);

  const handleAddToCart = async (product: Product) => {
    // إذا كان للمنتج متغيرات (مقاس/لون)، نوجه العميل لصفحة التفاصيل ليختار بنفسه
    if (product.variants && product.variants.length > 0) {
      router.push(`/${locale}/products/${product.id}`);
      return;
    }

    // إذا كان منتج عادي بدون متغيرات، يتم إضافته مباشرة بكود كمية 1 ومتغير undefined
    try {
      await addToCart(product.id, 1);
    } catch (error) {
      console.error("Failed to add standard product to cart", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6 text-amber-400">{t("title")}</h1>

      <div className="relative mb-6">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products..."
          className="w-full bg-white border border-zinc-800 rounded-xl pl-12 pr-4 py-3 text-black focus:outline-none focus:ring-1 focus:ring-amber-400"
        />
      </div>

      <div className="flex gap-2 mb-8 flex-wrap">
        {TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => setActiveType(type.value)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
              activeType === type.value
                ? "bg-green-300 text-black"
                : "bg-amber-300 text-zinc-700 hover:text-white"
            }`}
          >
            {t(type.label)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
        </div>
      ) : products.length === 0 ? (
        <p className="text-gray-700 text-center py-10 bg-white rounded-2xl border border-zinc-800">
          {t("noProducts")}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-gray-300 border border-zinc-800 rounded-2xl shadow-sm overflow-hidden hover:shadow-md hover:border-zinc-700 transition"
            >
              <Link href={`/${locale}/products/${product.id}`}>
                <div className="relative h-60 bg-white">
                  {product.images && product.images[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
                      No Image Available
                    </div>
                  )}
                </div>
              </Link>

              <div className="p-4 text-white">
                <Link href={`/${locale}/products/${product.id}`}>
                  <h3 className="font-semibold text-lg mb-1 hover:underline text-zinc-700 truncate">
                    {product.title}
                  </h3>
                  <p className="text-zinc-700 text-sm mb-3 truncate">
                    {product.description}
                  </p>
                  <p className="text-green-700 font-bold text-sm mb-3 truncate">
                    {product.stock} ✓ in Stock
                  </p>
                </Link>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xl text-amber-400">
                    {product.price} DZ
                  </span>
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={addingId === product.id}
                    className="bg-amber-400 text-black p-2.5 rounded-xl hover:bg-amber-300 transition disabled:opacity-50"
                  >
                    <ShoppingBag size={18} />
                  </button>
                  <WishlistButton productId={product.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
