import { useState } from "react";
import { cartApi } from "@/lib/cart";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { toast } from "sonner"; // ✅

export const useCart = () => {
  const { user } = useAuthStore();
  const router = useRouter();
  const locale = useLocale();
  const [addingId, setAddingId] = useState<string | null>(null);

  const addToCart = async (
    productId: string,
    quantity: number = 1,
    variantId?: string,
  ) => {
    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }
    try {
      setAddingId(productId);
      await cartApi.addToCart(productId, quantity, variantId || undefined);
      toast.success("Added to cart!");
    } catch {
      toast.error("Failed to add to cart");
    } finally {
      setAddingId(null);
    }
  };

  return { addToCart, addingId };
};
