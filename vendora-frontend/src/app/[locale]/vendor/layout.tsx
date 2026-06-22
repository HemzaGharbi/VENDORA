"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useRouter, usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { LayoutDashboard, Package, ShoppingBag, User } from "lucide-react";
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
    <div className="min-h-screen bg-black text-white flex">
      <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col gap-2">
        <div className="flex items-center justify-between mb-6">
          {" "}
          {/* ✅ */}
          <h2 className="text-amber-400 font-bold text-lg">{t("dashboard")}</h2>
          <NotificationBell /> {/* ✅ */}
        </div>
        {links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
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

      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col gap-2">
        <h2 className="text-amber-400 font-bold text-lg mb-6">
          {t("dashboard")}
        </h2>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition text-sm font-medium ${
              pathname === link.href
                ? "bg-amber-400 text-black"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800"
            }`}
          >
            <link.icon size={18} />
            {link.label}
          </Link>
        ))}
      </aside>

      {/* Content */}
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}
