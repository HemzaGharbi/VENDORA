"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { productsApi, Product } from "@/lib/products";
import { useCart } from "@/hooks/useCart";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { use } from "react";

export default function VendorStorePage({
  params,
}: {
  params: Promise<{ vendorId: string }>;
}) {
  const { vendorId } = use(params);
  const locale = useLocale();
  const { addToCart, addingId } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);

        const data = await productsApi.findAll();

        const vendorProducts = data.products.filter(
          (p: Product & { vendorId?: string }) => p.vendorId === vendorId,
        );

        setProducts(vendorProducts);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    void loadProducts();
  }, [vendorId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8 text-amber-500">Vendor Store</h1>

        {products.length === 0 ? (
          <p className="text-gray-500 text-center py-10">
            No products available
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition"
              >
                <Link href={`/${locale}/products/${product.id}`}>
                  <div className="relative h-60 bg-gray-100">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.title}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                        No Image
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-4">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full mb-2 inline-block">
                    {product.type}
                  </span>
                  <Link href={`/${locale}/products/${product.id}`}>
                    <h3 className="font-semibold text-gray-900 hover:underline truncate">
                      {product.title}
                    </h3>
                    <p className="text-gray-500 text-sm truncate mb-3">
                      {product.description}
                    </p>
                  </Link>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xl text-amber-500">
                      ${product.price}
                    </span>
                    {/* لو فيه variants، الـ customer يروح لصفحة المنتج يختار */}
                    {product.variants && product.variants.length > 0 ? (
                      <Link
                        href={`/${locale}/products/${product.id}`}
                        className="bg-amber-500 text-white p-2.5 rounded-xl hover:bg-amber-600 transition"
                      >
                        <ShoppingBag size={18} />
                      </Link>
                    ) : (
                      <button
                        onClick={() => addToCart(product.id)}
                        disabled={addingId === product.id}
                        className="bg-amber-500 text-white p-2.5 rounded-xl hover:bg-amber-600 transition disabled:opacity-50"
                      >
                        <ShoppingBag size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
