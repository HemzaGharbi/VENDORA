"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { productsApi, Product } from "@/lib/products";
import { cartApi } from "@/lib/cart";
import { useAuthStore } from "@/store/auth.store";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProductsPage() {
  const t = useTranslations("products");
  const locale = useLocale();
  const router = useRouter();
  const { user } = useAuthStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productsApi.findAll();

        if (data && Array.isArray(data)) {
          setProducts(data);
        } else {
          console.warn("Backend did not return an array:", data);
          setProducts([]);
        }
      } catch (error) {
        console.error("Error fetching products from API:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = async (productId: string) => {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      setAddingId(productId);
      await cartApi.addToCart(productId, 1);
    } catch (error) {
      console.error(error);
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8 text-amber-400">{t("title")}</h1>

      {!Array.isArray(products) || products.length === 0 ? (
        <p className="text-gray-500 text-center py-10 bg-zinc-900 rounded-2xl border border-zinc-800">
          {t("noProducts")}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-sm overflow-hidden hover:shadow-md hover:border-zinc-700 transition"
            >
              <Link href={`/${locale}/products/${product.id}`}>
                <div className="relative h-60 bg-zinc-800">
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
                  <h3 className="font-semibold text-lg mb-1 hover:underline text-zinc-100 truncate">
                    {product.title}
                  </h3>
                  <h3 className="font-semibold text-lg mb-1 hover:underline text-zinc-100 truncate">
                    {product.description}
                  </h3>
                </Link>
                <p className="text-zinc-400 text-sm mb-3">
                  {t("pieces", { count: product.stock })}
                </p>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xl text-amber-400">
                    ${product.price}
                  </span>
                  <button
                    onClick={() => handleAddToCart(product.id)}
                    disabled={addingId === product.id}
                    className="bg-amber-400 text-black p-2.5 rounded-xl hover:bg-amber-300 transition disabled:opacity-50"
                  >
                    <ShoppingBag size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
