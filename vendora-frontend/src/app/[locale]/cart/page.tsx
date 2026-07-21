"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import { cartApi } from "@/lib/cart";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Trash2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    price: number;
    images: string[];
  };
  variant?: {
    id: string;
    size: string;
    color: string;
  } | null;
}

interface Cart {
  id: string;
  items: CartItem[];
  totalPrice: number;
}

export default function CartPage() {
  const t = useTranslations("cart");
  const locale = useLocale();
  const router = useRouter();
  const { user, hydrated } = useAuthStore();

  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchCart = useCallback(async () => {
    try {
      const data = await cartApi.getCart();
      setCart(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }

    let isMounted = true;

    const loadData = async () => {
      try {
        if (isMounted) {
          await fetchCart();
        }
      } catch (err) {
        console.error(err);
      }
    };

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [hydrated, user, locale, router, fetchCart]);

  const handleRemove = async (itemId: string) => {
    try {
      setRemovingId(itemId);
      await cartApi.removeItem(itemId);
      await fetchCart();
      toast.success("Item removed");
    } catch {
      toast.error("Failed to remove item");
    } finally {
      setRemovingId(null);
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (updatingId === itemId) return;

    try {
      setUpdatingId(itemId);
      await cartApi.updateQuantity(itemId, quantity);
      await fetchCart();
      toast.success("Quantity updated");
    } catch {
      toast.error("Failed to update quantity");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClear = async () => {
    try {
      await cartApi.clearCart();
      await fetchCart();
      toast.success("Cart cleared");
    } catch {
      toast.error("Failed to clear cart");
    }
  };

  if (!hydrated || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-black bg-white">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8 text-amber-400">{t("title")}</h1>

        {!cart || cart.items.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag size={60} className="mx-auto text-zinc-700 mb-4" />
            <p className="text-zinc-700 text-lg mb-6">{t("empty")}</p>
            <Link
              href={`/${locale}/products`}
              className="bg-amber-400 text-black px-6 py-3 rounded-xl font-semibold hover:bg-amber-300 transition"
            >
              {t("continueShopping")}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-zinc-800 rounded-2xl p-4 flex gap-4"
                >
                  <div className="relative w-24 h-24 bg-white rounded-xl overflow-hidden">
                    {item.product.images[0] ? (
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-zinc-700 text-xs">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-zinc-700">
                      {item.product.title}
                    </h3>
                    {item.variant && (
                      <p className="text-xs text-gray-700 mt-0.5">
                        {item.variant.size} • {item.variant.color}
                      </p>
                    )}

                    <p className="text-amber-400 font-bold mt-1">
                      ${item.product.price}
                    </p>

                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() =>
                          handleUpdateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1 || updatingId === item.id}
                        className="w-7 h-7 bg-green-400 rounded-lg flex items-center justify-center hover:bg-green-700 transition disabled:opacity-50"
                      >
                        -
                      </button>
                      <span className="text-sm font-semibold w-6 text-center">
                        {updatingId === item.id ? "..." : item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          handleUpdateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={updatingId === item.id}
                        className="w-7 h-7 bg-green-300 rounded-lg flex items-center justify-center hover:bg-green-500 transition disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemove(item.id)}
                    disabled={removingId === item.id || updatingId === item.id}
                    className="text-zinc-700 hover:text-red-400 transition disabled:opacity-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}

              <button
                onClick={handleClear}
                className="text-red-400 hover:text-red-300 text-sm transition"
              >
                Clear Cart
              </button>
            </div>

            <div className="bg-white border border-zinc-800 rounded-2xl p-6 h-fit">
              <h2 className="text-xl font-bold mb-4">{t("total")}</h2>
              <div className="flex justify-between mb-6">
                <span className="text-zinc-700">Total</span>
                <span className="text-amber-400 font-bold text-xl">
                  ${cart.totalPrice.toFixed(2)}
                </span>
                <p>+ تكاليف الشحن </p>
              </div>
              <button
                onClick={() => router.push(`/${locale}/checkout`)}
                className="w-full bg-amber-400 text-black py-3 rounded-xl font-semibold hover:bg-amber-300 transition"
              >
                {t("checkout")}
              </button>
              <Link
                href={`/${locale}/products`}
                className="block text-center text-zinc-700 hover:text-black text-sm mt-4 transition"
              >
                {t("continueShopping")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
