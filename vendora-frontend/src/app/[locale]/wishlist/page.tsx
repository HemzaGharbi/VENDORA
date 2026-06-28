"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { wishlistApi, WishlistItem } from "@/lib/wishlist";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

export default function WishlistPage() {
  const t = useTranslations("wishlist");
  const locale = useLocale();
  const router = useRouter();
  const { user, hydrated } = useAuthStore();
  const { addToCart, addingId } = useCart();

  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }

    const loadWishlist = async () => {
      try {
        const data = await wishlistApi.getWishlist();
        setWishlist(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void loadWishlist();
  }, [hydrated, user, locale, router]);

  const handleRemove = async (productId: string) => {
    try {
      setRemovingId(productId);
      await wishlistApi.removeFromWishlist(productId);
      setWishlist((prev) =>
        prev.filter((item) => item.productId !== productId),
      );
      toast.success(t("RemovedFromWishlist"));
    } catch {
      toast.error(t("FailedToRemoveItem"));
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8 text-amber-400">{t("title")}</h1>

        {wishlist.length === 0 ? (
          <div className="text-center py-20">
            <Heart size={60} className="mx-auto text-zinc-600 mb-4" />
            <p className="text-zinc-400 text-lg mb-6">{t("empty")}</p>
            <Link
              href={`/${locale}/products`}
              className="bg-amber-400 text-black px-6 py-3 rounded-xl font-semibold hover:bg-amber-300 transition"
            >
              {t("continueShopping")}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {wishlist.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition"
              >
                {/* Image */}
                <Link href={`/${locale}/products/${item.product.id}`}>
                  <div className="relative h-48 bg-zinc-800">
                    {item.product.images[0] ? (
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.title}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
                        No Image
                      </div>
                    )}
                  </div>
                </Link>

                {/* Info */}
                <div className="p-4">
                  <span className="text-xs bg-zinc-700 text-zinc-300 px-2 py-1 rounded-full mb-2 inline-block">
                    {item.product.type}
                  </span>
                  <Link href={`/${locale}/products/${item.product.id}`}>
                    <h3 className="font-semibold text-zinc-100 hover:underline truncate">
                      {item.product.title}
                    </h3>
                  </Link>
                  <p className="text-amber-400 font-bold mt-1">
                    ${item.product.price}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => addToCart(item.product.id)}
                      disabled={addingId === item.product.id}
                      className="flex-1 flex items-center justify-center gap-1 bg-amber-400 text-black py-2 rounded-lg text-sm font-semibold hover:bg-amber-300 transition disabled:opacity-50"
                    >
                      <ShoppingBag size={14} />
                      {t("addToCart")}
                    </button>
                    <button
                      onClick={() => handleRemove(item.productId)}
                      disabled={removingId === item.productId}
                      className="p-2 bg-zinc-800 text-zinc-400 hover:text-red-400 rounded-lg transition disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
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
