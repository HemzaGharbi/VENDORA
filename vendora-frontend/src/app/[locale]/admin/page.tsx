"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { productsApi } from "@/lib/products";
import { orderApi } from "@/lib/order";
import { Package, ShoppingBag, Users } from "lucide-react";
import api from "@/lib/api";

export default function AdminDashboard() {
  const t = useTranslations("admin");

  const [totalProducts, setTotalProducts] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [products, orders, users] = await Promise.all([
          productsApi.findAll(),
          orderApi.getMyOrders(),
          api.get("/users"),
        ]);
        setTotalProducts(products.products.length);
        setTotalOrders(orders.length);
        setTotalUsers(users.data.length);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void loadStats();
  }, []);

  const stats = [
    {
      label: t("totalProducts"),
      value: totalProducts,
      icon: Package,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
    {
      label: t("totalOrders"),
      value: totalOrders,
      icon: ShoppingBag,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
    },
    {
      label: t("totalUsers"),
      value: totalUsers,
      icon: Users,
      color: "text-green-400",
      bg: "bg-green-400/10",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-amber-400 mb-8">
        {t("dashboard")}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white border-zinc-800 rounded-2xl p-6"
          >
            <div
              className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}
            >
              <stat.icon size={24} className={stat.color} />
            </div>
            <p className="text-zinc-700 border-b-2 border-r-2 text-sm mb-1">
              {stat.label}
            </p>
            <p className={`text-4xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
