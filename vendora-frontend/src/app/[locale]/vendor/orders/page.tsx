"use client";

import { useEffect, useState } from "react";
import { orderApi } from "@/lib/order";
import { toast } from "sonner";
import Image from "next/image";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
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
        return "text-yellow-400 bg-yellow-500/10";
      case "CONFIRMED":
        return "text-black bg-blue-500";
      case "SHIPPED":
        return "text-black bg-green-300";
      case "DELIVERED":
        return "text-black bg-green-400";
      case "CANCELLED":
        return "text-black bg-red-400";
      default:
        return "text-zinc-700 bg-white";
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
        <p className="text-zinc-700 text-center py-10 bg-white rounded-2xl border border-zinc-800">
          No orders yet
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-zinc-800 rounded-2xl p-6"
            >
              {/* Order Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-zinc-700 text-xs mb-1">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-zinc-700 text-xs">
                    #{order.id.slice(0, 8)}
                  </p>
                  <p className="text-zinc-900 text-sm mt-1 font-black">
                    Customer: {order.user?.email} • {order.user?.phone}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(order.status)}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-amber-400 font-bold">
                    ${getOrderTotal(order).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-3 mb-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="relative w-12 h-12 bg-white rounded-lg overflow-hidden">
                      {item.product.images[0] ? (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-zinc-700 text-xs">
                          N/A
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-zinc-700">
                        {item.product.title}
                      </p>
                      <p className="text-xs text-zinc-700">
                        x{item.quantity} • ${item.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Update Status */}
              {order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-zinc-700 text-sm">Update status:</span>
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
                          : "bg-amber-200 text-zinc-700 hover:text-green-700"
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
      )}
    </div>
  );
}
