"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import { authApi } from "@/lib/auth";
import { useRouter } from "next/navigation";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  LayoutDashboard,
} from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { useState } from "react";
import LanguageSwitcher from "./language.switcher";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const t = useTranslations("nav");
  const locale = useLocale();
  const [searchOpen, setSearchOpen] = useState(false);

  const handleLogout = async () => {
    await authApi.logout();
    logout();
    router.push(`/${locale}/login`);
  };

  return (
    <nav className="bg-black text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-8">
            <Link
              href={`/${locale}`}
              className="text-xl font-black tracking-widest mr-4"
            >
              VENDORA
            </Link>
            <Link
              href={`/${locale}/products?category=women`}
              className="text-xs font-bold tracking-widest hover:text-gray-300 transition uppercase"
            >
              {t("women")}
            </Link>
            <Link
              href={`/${locale}/products?category=men`}
              className="text-xs font-semibold tracking-widest text-gray-400 hover:text-white transition uppercase"
            >
              {t("men")}
            </Link>
            <Link
              href={`/${locale}/products?category=kids`}
              className="text-xs font-semibold tracking-widest text-gray-400 hover:text-white transition uppercase"
            >
              {t("kids")}
            </Link>
            <Link
              href={`/${locale}/products`}
              className="text-xs font-semibold tracking-widest text-gray-400 hover:text-white transition uppercase"
            >
              {t("products")}
            </Link>
          </div>

          <div className="flex items-center gap-5">
            <LanguageSwitcher />

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="text-white hover:text-gray-300 transition"
            >
              <Search size={20} />
            </button>

            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link
                    href={`/${locale}/admin`}
                    className="hover:text-gray-300 transition"
                  >
                    <LayoutDashboard size={20} />
                  </Link>
                )}
                <Link
                  href={`/${locale}/profile`}
                  className="hover:text-gray-300 transition"
                >
                  <User size={20} />
                </Link>
                <Link
                  href={`/${locale}/wishlist`}
                  className="hover:text-gray-300 transition"
                >
                  <Heart size={20} />
                </Link>
                <Link
                  href={`/${locale}/cart`}
                  className="hover:text-gray-300 transition"
                >
                  <ShoppingBag size={20} />
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-xs tracking-widest text-gray-400 hover:text-white transition uppercase"
                >
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link
                  href={`/${locale}/login`}
                  className="hover:text-gray-300 transition"
                >
                  <User size={20} />
                </Link>
                <Link
                  href={`/${locale}/wishlist`}
                  className="hover:text-gray-300 transition"
                >
                  <Heart size={20} />
                </Link>
                <Link
                  href={`/${locale}/cart`}
                  className="hover:text-gray-300 transition"
                >
                  <ShoppingBag size={20} />
                </Link>
              </>
            )}
          </div>
        </div>

        {searchOpen && (
          <div className="py-3 border-t border-gray-800">
            <input
              type="text"
              placeholder={t("search")}
              className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-gray-500"
              autoFocus
            />
          </div>
        )}
      </div>
    </nav>
  );
}
