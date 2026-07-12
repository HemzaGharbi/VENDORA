"use client";

import { useEffect, useState } from "react";
import { orderApi } from "@/lib/order";
import { toast } from "sonner";
import Image from "next/image";
import { useTranslations } from "next-intl";

interface OrderVariant {
  id: string;
  size: string;
  color: string;
}

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  variant: OrderVariant | null;
  product: {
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
  user: {
    email: string;
    phone: string;
  };
}

export default function VendorOrdersPage() {
  const t = useTranslations("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await orderApi.getVendorOrders();
        setOrders(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    void loadOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      setUpdatingId(orderId);
      await orderApi.updateStatusByVendor(orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
      );
      toast.success(`Order status updated to ${status}`);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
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

  const getOrderTotal = (order: Order) => {
    return order.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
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
      <h1 className="text-3xl font-bold text-amber-400 mb-8">Orders</h1>

      {orders.length === 0 ? (
        <p className="text-zinc-500 text-center py-10 bg-zinc-900 rounded-2xl border border-zinc-800">
          No orders yet
        </p>
      ) : (
        <div className="space-y-4">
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
                  <p className="text-zinc-300 text-sm mt-1">
                    {order.user?.email} • {order.user?.phone}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(order.status)}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-amber-400 font-bold">
                    {getOrderTotal(order).toFixed(2)} DZ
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
                      {/* ✅ عرض الـ variant */}

                      {item.variant && (
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {item.variant.size} • {item.variant.color}
                        </p>
                      )}

                      <p className="text-xs text-zinc-400">
                        pcs={item.quantity}, prix = {item.price} DZ
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Update Status */}
              {order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-zinc-400 text-sm">Update status:</span>
                  {(["CONFIRMED", "SHIPPED", "DELIVERED"] as const).map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => handleUpdateStatus(order.id, status)}
                        disabled={
                          updatingId === order.id || order.status === status
                        }
                        className={`text-xs px-3 py-1 rounded-full transition disabled:opacity-50 ${
                          order.status === status
                            ? getStatusColor(status)
                            : "bg-zinc-800 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {t(status)}
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
