"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: {
    title: string;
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
  };
}

export default function AdminOrdersPage() {
  const t = useTranslations("admin");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const res = await api.get("/orders/admin/all");
        setOrders(res.data);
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
      await api.patch(`/orders/admin/${orderId}/status`, { status });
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-amber-400 mb-8">{t("orders")}</h1>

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
                <p className="text-zinc-500 text-xs">#{order.id.slice(0, 8)}</p>
                <p className="text-zinc-300 text-sm mt-1">
                  {order.user?.email}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(order.status)}`}
                >
                  {order.status}
                </span>
                <span className="text-amber-400 font-bold">
                  ${order.totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-1 mb-4">
              {order.items.map((item) => (
                <p key={item.id} className="text-zinc-400 text-sm">
                  {item.product.title} × {item.quantity} — ${item.price}
                </p>
              ))}
            </div>

            {/* Update Status */}
            {order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
              <div className="flex items-center gap-2">
                <span className="text-zinc-400 text-sm">
                  {t("updateStatus")}:
                </span>
                {["CONFIRMED", "SHIPPED", "DELIVERED"].map((status) => (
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
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
