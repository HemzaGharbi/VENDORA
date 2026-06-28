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
  Package,
  Menu,
  X,
} from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import LanguageSwitcher from "./language.switcher";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const t = useTranslations("nav");
  const locale = useLocale();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      logout();
      setMobileMenuOpen(false);
      router.push(`/${locale}/login`);
    }
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <nav className="bg-white text-black border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-14">
          {/* Left - Logo + Categories (Desktop only) */}
          <div className="flex items-center gap-8">
            <Link
              href={`/${locale}`}
              className="text-xl font-black tracking-widest mr-4"
            >
              VENDORA
            </Link>

            {/* Desktop Categories */}
            <div className="hidden md:flex items-center gap-8">
              <Link
                href={`/${locale}/products?category=women`}
                className="text-xs font-bold tracking-widest hover:text-gray-600 transition uppercase"
              >
                {t("women")}
              </Link>
              <Link
                href={`/${locale}/products?category=men`}
                className="text-xs font-semibold tracking-widest text-gray-500 hover:text-black transition uppercase"
              >
                {t("men")}
              </Link>
              <Link
                href={`/${locale}/products?category=kids`}
                className="text-xs font-semibold tracking-widest text-gray-500 hover:text-black transition uppercase"
              >
                {t("kids")}
              </Link>
              <Link
                href={`/${locale}/products`}
                className="text-xs font-semibold tracking-widest text-gray-500 hover:text-black transition uppercase"
              >
                {t("products")}
              </Link>
            </div>
          </div>

          {/* Right - Icons (Desktop) */}
          <div className="hidden md:flex items-center gap-5">
            <LanguageSwitcher />

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="text-black hover:text-gray-600 transition"
            >
              <Search size={20} />
            </button>

            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link
                    href={`/${locale}/admin`}
                    className="hover:text-gray-600 transition"
                  >
                    <LayoutDashboard size={20} />
                  </Link>
                )}
                {user.role === "VENDOR" && (
                  <Link
                    href={`/${locale}/vendor`}
                    className="hover:text-gray-600 transition"
                  >
                    <LayoutDashboard size={20} />
                  </Link>
                )}
                <Link
                  href={`/${locale}/profile`}
                  className="hover:text-gray-600 transition"
                >
                  <User size={20} />
                </Link>
                <Link
                  href={`/${locale}/wishlist`}
                  className="hover:text-gray-600 transition"
                >
                  <Heart size={20} />
                </Link>
                <Link
                  href={`/${locale}/orders`}
                  className="hover:text-gray-600 transition"
                >
                  <Package size={20} />
                </Link>
                <Link
                  href={`/${locale}/cart`}
                  className="hover:text-gray-600 transition"
                >
                  <ShoppingBag size={20} />
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-xs tracking-widest text-gray-500 hover:text-black transition uppercase"
                >
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link
                  href={`/${locale}/login`}
                  className="hover:text-gray-600 transition"
                >
                  <User size={20} />
                </Link>
                <Link
                  href={`/${locale}/wishlist`}
                  className="hover:text-gray-600 transition"
                >
                  <Heart size={20} />
                </Link>
                <Link
                  href={`/${locale}/cart`}
                  className="hover:text-gray-600 transition"
                >
                  <ShoppingBag size={20} />
                </Link>
              </>
            )}
          </div>

          {/* Right - Mobile Burger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-black"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Search Bar (Desktop) */}
        {searchOpen && (
          <div className="py-3 border-t border-gray-200 hidden md:block">
            <input
              type="text"
              placeholder={t("search")}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const value = (e.target as HTMLInputElement).value;
                  router.push(
                    `/${locale}/products?search=${encodeURIComponent(value)}`,
                  );
                  setSearchOpen(false);
                }
              }}
              className="w-full bg-gray-100 text-black px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
              autoFocus
            />
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-6 py-4 space-y-1">
            {/* Search */}
            <input
              type="text"
              placeholder={t("search")}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const value = (e.target as HTMLInputElement).value;
                  router.push(
                    `/${locale}/products?search=${encodeURIComponent(value)}`,
                  );
                  closeMenu();
                }
              }}
              className="w-full bg-gray-100 text-black px-4 py-2 rounded-lg text-sm mb-4 focus:outline-none focus:ring-1 focus:ring-gray-400"
            />

            {/* Language */}
            <div className="pb-3 mb-3 border-b border-gray-200">
              <LanguageSwitcher />
            </div>

            {/* Categories */}
            <Link
              onClick={closeMenu}
              href={`/${locale}/products?category=women`}
              className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
            >
              {t("women")}
            </Link>
            <Link
              onClick={closeMenu}
              href={`/${locale}/products?category=men`}
              className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
            >
              {t("men")}
            </Link>
            <Link
              onClick={closeMenu}
              href={`/${locale}/products?category=kids`}
              className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
            >
              {t("kids")}
            </Link>
            <Link
              onClick={closeMenu}
              href={`/${locale}/products`}
              className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
            >
              {t("products")}
            </Link>

            <div className="border-t border-gray-200 my-2"></div>

            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link
                    onClick={closeMenu}
                    href={`/${locale}/admin`}
                    className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                  >
                    <LayoutDashboard size={18} />
                    Admin Dashboard
                  </Link>
                )}
                {user.role === "VENDOR" && (
                  <Link
                    onClick={closeMenu}
                    href={`/${locale}/vendor`}
                    className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                  >
                    <LayoutDashboard size={18} />
                    Vendor Dashboard
                  </Link>
                )}
                <Link
                  onClick={closeMenu}
                  href={`/${locale}/profile`}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                >
                  <User size={18} />
                  Profile
                </Link>
                <Link
                  onClick={closeMenu}
                  href={`/${locale}/wishlist`}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                >
                  <Heart size={18} />
                  Wishlist
                </Link>
                <Link
                  onClick={closeMenu}
                  href={`/${locale}/orders`}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                >
                  <Package size={18} />
                  Orders
                </Link>
                <Link
                  onClick={closeMenu}
                  href={`/${locale}/cart`}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                >
                  <ShoppingBag size={18} />
                  Cart
                </Link>

                <div className="border-t border-gray-200 my-2"></div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-red-500 hover:text-red-600 transition w-full text-left"
                >
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link
                  onClick={closeMenu}
                  href={`/${locale}/login`}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                >
                  <User size={18} />
                  {t("login")}
                </Link>
                <Link
                  onClick={closeMenu}
                  href={`/${locale}/register`}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-amber-600"
                >
                  {t("register")}
                </Link>
                <Link
                  onClick={closeMenu}
                  href={`/${locale}/wishlist`}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                >
                  <Heart size={18} />
                  Wishlist
                </Link>
                <Link
                  onClick={closeMenu}
                  href={`/${locale}/cart`}
                  className="flex items-center gap-3 py-3 text-sm font-medium text-gray-700 hover:text-amber-600 transition"
                >
                  <ShoppingBag size={18} />
                  Cart
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
