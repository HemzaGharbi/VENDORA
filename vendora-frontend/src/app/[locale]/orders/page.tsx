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

interface OrderVariant {
  id: string;
  size: string;
  color: string;
}

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  variant?: OrderVariant | null;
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
      toast.success("Order cancelled");
    } catch {
      toast.error("Failed to cancel order");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "text-yellow-500 bg-yellow-50 border border-yellow-200";
      case "CONFIRMED":
        return "text-blue-500 bg-blue-50 border border-blue-200";
      case "SHIPPED":
        return "text-purple-500 bg-purple-50 border border-purple-200";
      case "DELIVERED":
        return "text-green-500 bg-green-50 border border-green-200";
      case "CANCELLED":
        return "text-red-500 bg-red-50 border border-red-200";
      default:
        return "text-gray-500 bg-gray-50 border border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8 text-amber-500">{t("title")}</h1>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag size={60} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg mb-6">{t("noOrders")}</p>
            <Link
              href={`/${locale}/products`}
              className="bg-amber-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-amber-600 transition"
            >
              {t("continueShopping")}
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                {/* Order Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-gray-400 text-xs mb-1">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-gray-400 text-xs">
                      #{order.id.slice(0, 8)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(order.status)}`}
                    >
                      {t(
                        order.status as
                          | "PENDING"
                          | "CONFIRMED"
                          | "SHIPPED"
                          | "DELIVERED"
                          | "CANCELLED",
                      )}
                    </span>
                    <span className="text-amber-500 font-bold">
                      ${order.totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-3 mb-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="relative w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                        {item.product.images[0] ? (
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-gray-400 text-xs">
                            N/A
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {item.product.title}
                        </p>
                        {/* ✅ عرض الـ variant */}
                        {item.variant && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            {item.variant.size} • {item.variant.color}
                          </p>
                        )}
                        <p className="text-xs text-gray-400">
                          P{item.quantity} • ${item.price}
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
                    className="text-red-500 hover:text-red-600 text-sm transition disabled:opacity-50"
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
