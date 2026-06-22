"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { addressApi, Address } from "@/lib/address";
import { orderApi } from "@/lib/order";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Check } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function CheckoutPage() {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const router = useRouter();
  const { user } = useAuthStore();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("auth-token") : null;

    if (!user && !token) {
      router.push(`/${locale}/login`);
      return;
    }

    let isMounted = true;

    const loadData = async () => {
      try {
        const data = await addressApi.getAll();
        if (isMounted) {
          setAddresses(data);
          const def = data.find((a) => a.isDefault);
          if (def) setSelectedId(def.id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [user, locale, router]);

  const handlePlaceOrder = async () => {
    if (!selectedId) return;
    try {
      setPlacing(true);
      setError(null);
      await orderApi.create(selectedId);
      toast.success(t("orderSuccess"));
      router.push(`/${locale}/orders`);
    } catch {
      toast.error(t("orderError"));
      setError(t("orderError"));
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8 text-amber-400">{t("title")}</h1>

        {/* Select Address */}
        <h2 className="text-xl font-semibold mb-4">{t("selectAddress")}</h2>

        {addresses.length === 0 ? (
          <div className="text-center py-10 bg-zinc-900 rounded-2xl border border-zinc-800 mb-6">
            <MapPin size={40} className="mx-auto text-zinc-600 mb-3" />
            <p className="text-zinc-400 mb-4">{t("noAddresses")}</p>
            <Link
              href={`/${locale}/profile`}
              className="bg-amber-400 text-black px-6 py-2 rounded-xl font-semibold hover:bg-amber-300 transition"
            >
              {t("addAddress")}
            </Link>
          </div>
        ) : (
          <div className="space-y-3 mb-8">
            {addresses.map((address) => (
              <button
                key={address.id}
                onClick={() => setSelectedId(address.id)}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  selectedId === address.id
                    ? "border-amber-400 bg-zinc-800"
                    : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-zinc-100">
                      {address.street}, {address.city}
                    </p>
                    <p className="text-zinc-400 text-sm mt-1">
                      {address.country} • {address.phone}
                    </p>
                    {address.isDefault && (
                      <span className="text-xs bg-amber-400 text-black px-2 py-0.5 rounded-full mt-2 inline-block">
                        {t("default")}
                      </span>
                    )}
                  </div>
                  {selectedId === address.id && (
                    <Check size={20} className="text-amber-400" />
                  )}
                </div>
              </button>
            ))}

            {/* Add New Address */}
            <Link
              href={`/${locale}/profile`}
              className="flex items-center gap-2 text-zinc-400 hover:text-amber-400 transition text-sm"
            >
              <Plus size={16} />
              {t("addAddress")}
            </Link>
          </div>
        )}

        {/* Error */}
        {error && (
          <p className="text-red-400 text-sm text-center mb-4">{error}</p>
        )}

        {/* Place Order */}
        <button
          onClick={handlePlaceOrder}
          disabled={!selectedId || placing}
          className="w-full bg-amber-400 text-black py-3 rounded-xl font-semibold hover:bg-amber-300 transition disabled:opacity-50"
        >
          {placing ? "..." : t("placeOrder")}
        </button>
      </div>
    </div>
  );
}
