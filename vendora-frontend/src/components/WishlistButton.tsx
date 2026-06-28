"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { wishlistApi, WishlistItem } from "@/lib/wishlist";
import { useAuthStore } from "@/store/auth.store";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface WishlistButtonProps {
  productId: string;
}

export default function WishlistButton({ productId }: WishlistButtonProps) {
  const t = useTranslations("wishlist");
  const locale = useLocale();
  const router = useRouter();
  const { user, hydrated } = useAuthStore();

  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);

  // فحص ما إذا كان المنتج مضافاً مسبقاً عند تحميل الصفحة
  useEffect(() => {
    if (!hydrated || !user) return;

    const checkWishlistStatus = async () => {
      try {
        const wishlist: WishlistItem[] = await wishlistApi.getWishlist();
        const found = wishlist.some((item) => item.productId === productId);
        setIsFavorite(found);
      } catch (error) {
        console.error("Error fetching wishlist status:", error);
      }
    };

    void checkWishlistStatus();
  }, [productId, hydrated, user]);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error(t("pleaseLoginFirst") || "Please login first");
      router.push(`/${locale}/login`);
      return;
    }

    try {
      setLoading(true);
      if (isFavorite) {
        await wishlistApi.removeFromWishlist(productId);
        setIsFavorite(false);
        toast.success(t("RemovedFromWishlist"));
      } else {
        await wishlistApi.addToWishlist(productId);
        setIsFavorite(true);
        toast.success(t("AddedToWishlist"));
      }
    } catch (error) {
      toast.error(t("actionFailed"));
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleWishlist}
      disabled={loading}
      className="p-4"
      aria-label="Toggle Wishlist"
    >
      <Heart
        size={24}
        className={isFavorite ? "fill-red-500 text-red-500" : "text-zinc-700"}
      />
    </button>
  );
}
