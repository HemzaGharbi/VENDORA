"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { orderApi } from "@/lib/order";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    title: string;
    images: string[];
  };
}

interface Order {
  id: string;
  status: string;
  totalPrice: number;
  createdAt: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const t = useTranslations("orders");
  const locale = useLocale();
  const router = useRouter();
  const { user, hydrated } = useAuthStore();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }

    const loadOrders = async () => {
      try {
        const data = await orderApi.getMyOrders();
        setOrders(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void loadOrders();
  }, [hydrated, user, locale, router]);

  const handleCancel = async (orderId: string) => {
    try {
      setCancellingId(orderId);
      await orderApi.cancel(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "CANCELLED" } : o)),
      );
      toast.success(t("orderCancelled"));
    } catch {
      toast.error(t("errorCancelled"));
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "text-yellow-400 bg-yellow-400/10";
      case "CONFIRMED":
        return "text-blue-400 bg-blue-400/10";
      case "SHIPPED":
        return "text-purple-400 bg-purple-400/10";
      case "DELIVERED":
        return "text-green-400 bg-green-400/10";
      case "CANCELLED":
        return "text-red-400 bg-red-400/10";
      default:
        return "text-zinc-400 bg-zinc-400/10";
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
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8 text-amber-400">{t("title")}</h1>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag size={60} className="mx-auto text-zinc-600 mb-4" />
            <p className="text-zinc-400 text-lg mb-6">{t("noOrders")}</p>
            <Link
              href={`/${locale}/products`}
              className="bg-amber-400 text-black px-6 py-3 rounded-xl font-semibold hover:bg-amber-300 transition"
            >
              {t("continueShopping")}
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6"
              >
                {/* Order Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-zinc-400 text-xs mb-1">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-zinc-500 text-xs">
                      #{order.id.slice(0, 8)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(order.status)}`}
                    >
                      {t(order.status as keyof typeof t)}
                    </span>
                    <span className="text-amber-400 font-bold">
                      ${order.totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-3 mb-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="relative w-12 h-12 bg-zinc-800 rounded-lg overflow-hidden">
                        {item.product.images[0] ? (
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.title}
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
                      <div className="flex-1">
                        <p className="text-sm text-zinc-100">
                          {item.product.title}
                        </p>
                        <p className="text-xs text-zinc-400">
                          x{item.quantity} • ${item.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cancel Button */}
                {order.status === "PENDING" && (
                  <button
                    onClick={() => handleCancel(order.id)}
                    disabled={cancellingId === order.id}
                    className="text-red-400 hover:text-red-300 text-sm transition disabled:opacity-50"
                  >
                    {cancellingId === order.id ? "..." : t("cancel")}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
