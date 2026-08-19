"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { vendorApi, VendorDashboard } from "@/lib/vendor";
import { DollarSign, Package, Clock } from "lucide-react";

export default function VendorDashboardPage() {
  const t = useTranslations("vendor");

  const [data, setData] = useState<VendorDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const res = await vendorApi.getDashboard();
        setData(res);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    void loadDashboard();
  }, []);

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

  if (!data || !data.metrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-zinc-700">Failed to load dashboard</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  const stats = [
    {
      label: t("totalRevenue"),
      value: `${(data.metrics.totalRevenue ?? 0).toFixed(2)} DZ`,
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-amber-400/10",
    },
    {
      label: t("totalSold"),
      value: data.metrics.totalProductsSold,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-400/10",
    },
    {
      label: t("pendingOrders"),
      value: data.metrics.pendingOrders,
      icon: Clock,
      color: "text-yellow-500",
      bg: "bg-yellow-400/10",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-amber-400 mb-8">
        {t("dashboard")}
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-zinc-800 rounded-2xl p-6"
          >
            <div
              className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}
            >
              <stat.icon size={24} className={stat.color} />
            </div>
            <p className="text-black text-sm mb-1">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Sales */}
      <h2 className="text-xl font-semibold mb-4">{t("recentSales")}</h2>

      {data.recentSales.length === 0 ? (
        <p className="text-red-600 text-center py-10 bg-white rounded-2xl border border-zinc-800">
          {t("noSales")}
        </p>
      ) : (
        <div className="bg-white border border-zinc-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left p-4 text-amber-500 text-sm">
                  {t("product")}
                </th>
                <th className="text-left p-4 text-amber-500 text-sm">
                  {t("quantity")}
                </th>
                <th className="text-left p-4 text-amber-500 text-sm">
                  {t("price")}
                </th>
                <th className="text-left p-4 text-amber-500 text-sm">
                  {t("status")}
                </th>
                <th className="text-left p-4 text-amber-500 text-sm">
                  {t("date")}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.recentSales.map((sale, index) => (
                <tr
                  key={`${sale.orderId}-${index}`}
                  className="border-b border-zinc-800 hover:bg-zinc-800/50 transition"
                >
                  <td className="p-4 text-zinc-700">{sale.productTitle}</td>
                  <td className="p-4 text-zinc-700">{sale.quantity}</td>
                  <td className="p-4 text-blue-600 font-semibold">
                    {sale.price} DZ
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-semibold ${getStatusColor(sale.status)}`}
                    >
                      {sale.status}
                    </span>
                  </td>
                  <td className="p-4 text-zinc-700 text-sm">
                    {new Date(sale.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
