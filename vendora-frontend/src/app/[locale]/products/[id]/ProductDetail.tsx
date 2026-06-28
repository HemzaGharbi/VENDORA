"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { productsApi, Product } from "@/lib/products";
import Image from "next/image";
import { ShoppingBag, ArrowLeft, CreditCard } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import WishlistButton from "@/components/WishlistButton";
import { useRouter } from "next/navigation";

export default function ProductDetail({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const { addToCart, addingId: adding } = useCart();
  const locale = useLocale();
  const t = useTranslations("products");
  const router = useRouter();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await productsApi.findOne(id);
        setProduct(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-black">
        <p>Product not found</p>
      </div>
    );
  }
  const handleAddToCart = async (redirectToCart: boolean = false) => {
    if (!product) return;

    try {
      await addToCart(product.id, quantity);

      if (redirectToCart) {
        router.push(`/${locale}/cart`);
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <Link
          href={`/${locale}/products`}
          className="flex items-center gap-2 text-zinc-700 hover:text-amber-400 transition mb-8"
        >
          <ArrowLeft size={24} />
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <div className="relative h-96 bg-white rounded-2xl overflow-hidden mb-4">
              {product.images[activeImage] ? (
                <Image
                  src={product.images[activeImage]}
                  alt={product.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-zinc-700">
                  No Image
                </div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImage(index)}
                    className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                      activeImage === index
                        ? "border-amber-400"
                        : "border-zinc-700"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.title} ${index}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <span className="text-xs bg-white text-zinc-700 px-3 py-1 rounded-full w-fit">
              {product.type}
            </span>

            <h1 className="text-3xl font-bold">{product.title}</h1>
            <div>
              <p className="text-zinc-700 leading-relaxed">
                {product.description}
              </p>
            </div>

            <p className="text-4xl font-bold text-amber-400">
              {product.price} DZ
            </p>
            <p
              className={`text-sm font-semibold ${product.stock > 0 ? "text-green-400" : "text-red-400"}`}
            >
              {product.stock > 0
                ? `✓ ${"in Stock"} (${product.stock})`
                : `✗ ${"Out Of Stock"}`}
            </p>

            {product.stock > 0 && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 bg-green-300 rounded-lg flex items-center justify-center hover:bg-green-700 transition"
                >
                  -
                </button>
                <span className="text-lg font-semibold w-8 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  className="w-8 h-8 bg-green-300 rounded-lg flex items-center justify-center hover:bg-green-700 transition"
                >
                  +
                </button>
                <WishlistButton productId={product.id} />
              </div>
            )}
            <button
              onClick={() => handleAddToCart(false)}
              disabled={adding !== null || product.stock === 0}
              className="flex items-center justify-center gap-2 bg-amber-400 text-black py-3 rounded-xl font-semibold hover:bg-amber-300 transition disabled:opacity-50 mt-2"
            >
              <ShoppingBag size={20} />
              {adding !== null ? "..." : "addToCart"}
            </button>

            <button
              onClick={() => handleAddToCart(true)}
              className="flex items-center justify-center gap-2 bg-amber-400 text-black py-3 rounded-xl font-semibold hover:bg-amber-300 transition disabled:opacity-50 mt-2"
            >
              <CreditCard size={20} />
              {t("BuyNow")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
