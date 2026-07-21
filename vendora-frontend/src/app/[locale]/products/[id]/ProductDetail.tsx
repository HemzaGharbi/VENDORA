"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { productsApi, Product } from "@/lib/products";
import Image from "next/image";
import {
  ShoppingBag,
  ArrowLeft,
  CreditCard,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from "lucide-react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import WishlistButton from "@/components/WishlistButton";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";

export default function ProductDetail({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const { addToCart, addingId: adding } = useCart();
  const { user } = useAuthStore();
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

  const selectedVariant = useMemo(() => {
    if (!product || product.variants.length === 0) return null;
    if (!selectedSize || !selectedColor) return null;
    return (
      product.variants.find(
        (v) => v.size === selectedSize && v.color === selectedColor,
      ) ?? null
    );
  }, [selectedSize, selectedColor, product]);

  const sizes = product
    ? [...new Set(product.variants.map((v) => v.size))]
    : [];
  const colors = selectedSize
    ? (product?.variants
        .filter((v) => v.size === selectedSize && v.stock > 0)
        .map((v) => v.color) ?? [])
    : [];

  const availableStock = (() => {
    if (!product) return 0;
    if (product.variants.length > 0) {
      return selectedVariant ? selectedVariant.stock : 0;
    }
    return product.stock;
  })();

  const prevImage = useCallback(() => {
    if (!product) return;
    setActiveImage((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1,
    );
  }, [product]);

  const nextImage = useCallback(() => {
    if (!product) return;
    setActiveImage((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1,
    );
  }, [product]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevImage();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxOpen, prevImage, nextImage]);

  const handleAddToCart = async (redirectToCart: boolean = false) => {
    if (!product) return;
    if (!user) {
      router.push(`/${locale}/login`);
    }

    if (product.variants.length > 0 && !selectedVariant) {
      toast.error("Please select size and color first");
      return;
    }

    try {
      await addToCart(product.id, quantity, selectedVariant?.id);
      if (redirectToCart) {
        router.push(`/${locale}/cart`);
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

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

  return (
    <div className="min-h-screen bg-white text-black">
      {lightboxOpen && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition z-10"
          >
            <X size={32} />
          </button>

          {product.images.length > 1 && (
            <p className="absolute top-4 left-1/2 -translate-x-1/2 text-white text-sm">
              {activeImage + 1} / {product.images.length}
            </p>
          )}

          {product.images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              className="absolute left-4 text-white hover:text-amber-400 transition z-10"
            >
              <ChevronLeft size={48} />
            </button>
          )}

          <div
            className="relative w-full max-w-3xl max-h-[85vh] mx-16"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={product.images[activeImage]}
              alt={product.title}
              width={800}
              height={800}
              className="object-contain w-full h-full max-h-[85vh] rounded-xl"
            />
          </div>

          {product.images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              className="absolute right-4 text-white hover:text-amber-400 transition z-10"
            >
              <ChevronRight size={48} />
            </button>
          )}

          {product.images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {product.images.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImage(index);
                  }}
                  className={`w-2 h-2 rounded-full transition ${
                    activeImage === index ? "bg-amber-400" : "bg-white/50"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-10">
        <Link
          href={`/${locale}/products`}
          className="flex items-center gap-2 text-zinc-700 hover:text-amber-400 transition mb-8"
        >
          <ArrowLeft size={24} />
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <div className="relative h-96 bg-white rounded-2xl overflow-hidden mb-4 group">
              {product.images[activeImage] ? (
                <>
                  <Image
                    src={product.images[activeImage]}
                    alt={product.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover cursor-zoom-in"
                    onClick={() => setLightboxOpen(true)}
                  />

                  <div
                    className="absolute top-3 right-3 bg-black/40 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition cursor-zoom-in"
                    onClick={() => setLightboxOpen(true)}
                  >
                    <ZoomIn size={16} />
                  </div>

                  {product.images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-black p-2 rounded-full shadow transition opacity-0 group-hover:opacity-100"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-black p-2 rounded-full shadow transition opacity-0 group-hover:opacity-100"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </>
                  )}
                </>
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
                        : "border-zinc-400"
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
            <span className="text-xs bg-gray-100 text-zinc-700 px-3 py-1 rounded-full w-fit">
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

            {sizes.length > 0 && (
              <div>
                <p className="font-semibold mb-2 text-gray-700">
                  {t("selectSize")}
                </p>
                <div className="flex gap-2 flex-wrap">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => {
                        setSelectedSize(size);
                        setSelectedColor(null);
                      }}
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-semibold transition ${
                        selectedSize === size
                          ? "border-amber-400 bg-amber-50 text-amber-600"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedSize && colors.length > 0 && (
              <div>
                <p className="font-semibold mb-2 text-gray-700">
                  {t("selectColor")}
                </p>
                <div className="flex gap-2 flex-wrap">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-semibold transition ${
                        selectedColor === color
                          ? "border-amber-400 bg-amber-50 text-amber-600"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.variants.length > 0 ? (
              selectedVariant ? (
                <p
                  className={`text-sm font-semibold ${selectedVariant.stock > 0 ? "text-green-500" : "text-red-500"}`}
                >
                  {selectedVariant.stock > 0
                    ? `✓ ${t("inStock")} (${selectedVariant.stock} ${t("pieces")})`
                    : `✗ ${t("outOfStock")}`}
                </p>
              ) : (
                <p className="text-sm text-gray-400">{t("selectVariant")}</p>
              )
            ) : (
              <p
                className={`text-sm font-semibold ${product.stock > 0 ? "text-green-500" : "text-red-500"}`}
              >
                {product.stock > 0
                  ? `✓ In Stock (${product.stock})`
                  : "✗ Out Of Stock"}
              </p>
            )}

            {availableStock > 0 && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 bg-gray-300 rounded-lg flex items-center justify-center hover:bg-green-500 transition"
                >
                  -
                </button>
                <span className="text-lg font-semibold w-8 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(availableStock, q + 1))
                  }
                  className="w-8 h-8 bg-gray-300 rounded-lg flex items-center justify-center hover:bg-green-500 transition"
                >
                  +
                </button>
                <WishlistButton productId={product.id} />
              </div>
            )}

            <button
              onClick={() => handleAddToCart(false)}
              disabled={adding !== null || availableStock === 0}
              className="flex items-center justify-center gap-2 bg-amber-400 text-black py-3 rounded-xl font-semibold hover:bg-amber-300 transition disabled:opacity-50 mt-2"
            >
              <ShoppingBag size={20} />
              {adding !== null ? "..." : t("AddToCart")}
            </button>

            <button
              onClick={() => handleAddToCart(true)}
              disabled={adding !== null || availableStock === 0}
              className="flex items-center justify-center gap-2 bg-amber-500 text-black py-3 rounded-xl font-semibold hover:bg-gray-300 transition disabled:opacity-50 mt-2"
            >
              <CreditCard size={20} />
              {t("BuyNow")}
            </button>
            <Link
              className="flex items-center justify-center gap-2 bg-blue-200 text-black py-3 rounded-xl font-semibold hover:bg-amber-300 transition disabled:opacity-50 mt-2"
              href={`/${locale}/store/${product.vendorId}`}
            >
              {t("ViewAllProductsFromThisVendor")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
