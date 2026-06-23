"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useRouter, usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  User,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";
import NotificationBell from "@/components/notification-bell";

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, hydrated } = useAuthStore();
  const router = useRouter();
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("vendor");
  const [sidebarOpen, setSidebarOpen] = useState(false); // ✅

  useEffect(() => {
    if (!hydrated) return;
    if (!user || (user.role !== "VENDOR" && user.role !== "ADMIN")) {
      router.push(`/${locale}`);
    }
  }, [hydrated, user, locale, router]);

  const links = [
    { href: `/${locale}/vendor`, label: t("dashboard"), icon: LayoutDashboard },
    {
      href: `/${locale}/vendor/products`,
      label: t("myProducts"),
      icon: Package,
    },
    { href: `/${locale}/vendor/orders`, label: "Orders", icon: ShoppingBag },
    { href: `/${locale}/vendor/profile`, label: "Profile", icon: User },
  ];

  if (!user || (user.role !== "VENDOR" && user.role !== "ADMIN")) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* ✅ Top bar للموبايل بس */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-zinc-800">
        <button onClick={() => setSidebarOpen(true)} className="text-white">
          <Menu size={24} />
        </button>
        <h2 className="text-amber-400 font-bold">{t("dashboard")}</h2>
        <NotificationBell />
      </div>

      <div className="flex">
        {/* ✅ Sidebar - يظهر دايماً في الديسكتوب، ويتحكم فيه في الموبايل */}
        <aside
          className={`
            fixed md:static top-0 left-0 h-full w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col gap-2 z-50
            transition-transform duration-300
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          `}
        >
          {/* Header جوة الـ sidebar (ديسكتوب) */}
          <div className="hidden md:flex items-center justify-between mb-6">
            <h2 className="text-amber-400 font-bold text-lg">
              {t("dashboard")}
            </h2>
            <NotificationBell />
          </div>

          {/* زرار إغلاق (موبايل بس) */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden self-end mb-4 text-zinc-400"
          >
            <X size={24} />
          </button>

          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)} // ✅ يقفل بعد الاختيار
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition text-sm font-medium ${
                pathname === item.href
                  ? "bg-amber-400 text-black"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800"
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          ))}
        </aside>

        {/* ✅ Overlay لما الـ sidebar مفتوح في الموبايل */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Content - بكامل الشاشة في الموبايل */}
        <main className="flex-1 p-4 md:p-8 overflow-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
