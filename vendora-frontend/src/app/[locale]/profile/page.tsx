"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { userApi } from "@/lib/user";
import { addressApi, Address } from "@/lib/address";
import { User, Lock, MapPin, Plus, Trash2, Check } from "lucide-react";
import { toast } from "sonner";

export default function ProfilePage() {
  const t = useTranslations("profile");
  const locale = useLocale();
  const router = useRouter();
  const { user, hydrated, setAuth, token } = useAuthStore();

  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Profile form
  const [email, setEmail] = useState(() => user?.email ?? "");
  const [phone, setPhone] = useState(() => user?.phone ?? "");

  // Password form
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Address form
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [addressPhone, setAddressPhone] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }

    const loadAddresses = async () => {
      try {
        const data = await addressApi.getAll();
        setAddresses(data);
      } catch (err) {
        console.error(err);
      }
    };
    void loadAddresses();
  }, [hydrated, user, locale, router]);

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      await userApi.updateProfile({ email, phone: Number(phone) });
      if (user && token) {
        setAuth({ ...user, email, phone }, token);
      }
      toast.success(t("updateSuccess"));
      setSuccess(t("updateSuccess"));
      setEditing(false);
    } catch {
      toast.error(t("updateError"));
      setError(t("updateError"));
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      setLoading(true);
      setError(null);
      await userApi.changePassword({ oldPassword, newPassword });
      toast.success(t("updateSuccess"));
      setSuccess(t("updateSuccess"));
      setChangingPassword(false);
      setOldPassword("");
      setNewPassword("");
    } catch {
      toast.success(t("updateError"));
      setError(t("updateError"));
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async () => {
    try {
      setLoading(true);
      await addressApi.create({ street, city, country, phone: addressPhone });
      const data = await addressApi.getAll();
      setAddresses(data);
      setShowAddAddress(false);
      setStreet("");
      setCity("");
      setCountry("");
      setAddressPhone("");
      setIsDefault(false);
      toast.success(t("addressAdded"));
    } catch {
      toast.success(t("updateError"));
      setError(t("updateError"));
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await addressApi.setDefault(id);
      const data = await addressApi.getAll();
      setAddresses(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await addressApi.remove(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      toast.error(t("addressRemovedError"));
      console.error(err);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <h1 className="text-3xl font-bold text-amber-400">{t("title")}</h1>

        {/* Success/Error */}
        {success && (
          <p className="text-green-400 text-sm bg-green-400/10 px-4 py-2 rounded-lg">
            {success}
          </p>
        )}
        {error && (
          <p className="text-red-400 text-sm bg-red-400/10 px-4 py-2 rounded-lg">
            {error}
          </p>
        )}

        {/* Profile Info */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center">
                <User size={20} className="text-black" />
              </div>
              <h2 className="text-xl font-semibold">{t("title")}</h2>
            </div>
            <button
              onClick={() => setEditing(!editing)}
              className="text-sm text-amber-400 hover:text-amber-300 transition"
            >
              {editing ? t("cancel") : t("edit")}
            </button>
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  {t("email")}
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  {t("phone")}
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
              <button
                onClick={handleUpdateProfile}
                disabled={loading}
                className="bg-amber-400 text-black px-6 py-2 rounded-lg font-semibold hover:bg-amber-300 transition disabled:opacity-50"
              >
                {loading ? "..." : t("save")}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-zinc-400">{t("email")}</span>
                <span>{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">{t("phone")}</span>
                <span>{user.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">{t("role")}</span>
                <span className="text-amber-400">{user.role}</span>
              </div>
            </div>
          )}
        </div>

        {/* Change Password */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center">
                <Lock size={20} className="text-amber-400" />
              </div>
              <h2 className="text-xl font-semibold">{t("changePassword")}</h2>
            </div>
            <button
              onClick={() => setChangingPassword(!changingPassword)}
              className="text-sm text-amber-400 hover:text-amber-300 transition"
            >
              {changingPassword ? t("cancel") : t("edit")}
            </button>
          </div>

          {changingPassword && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  {t("oldPassword")}
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">
                  {t("newPassword")}
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
              <button
                onClick={handleChangePassword}
                disabled={loading}
                className="bg-amber-400 text-black px-6 py-2 rounded-lg font-semibold hover:bg-amber-300 transition disabled:opacity-50"
              >
                {loading ? "..." : t("save")}
              </button>
            </div>
          )}
        </div>

        {/* Addresses */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center">
                <MapPin size={20} className="text-amber-400" />
              </div>
              <h2 className="text-xl font-semibold">{t("addresses")}</h2>
            </div>
            <button
              onClick={() => setShowAddAddress(!showAddAddress)}
              className="flex items-center gap-1 text-sm text-amber-400 hover:text-amber-300 transition"
            >
              <Plus size={16} />
              {t("addAddress")}
            </button>
          </div>

          {/* Add Address Form */}
          {showAddAddress && (
            <div className="space-y-3 mb-6 p-4 bg-zinc-800 rounded-xl">
              <input
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder={t("street")}
                className="w-full bg-zinc-700 border border-zinc-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={t("city")}
                className="w-full bg-zinc-700 border border-zinc-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder={t("country")}
                className="w-full bg-zinc-700 border border-zinc-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <input
                value={addressPhone}
                onChange={(e) => setAddressPhone(e.target.value)}
                placeholder={t("phone2")}
                className="w-full bg-zinc-700 border border-zinc-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <label className="flex items-center gap-2 text-sm text-zinc-400">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                />
                {t("default")}
              </label>
              <button
                onClick={handleAddAddress}
                disabled={loading}
                className="bg-amber-400 text-black px-6 py-2 rounded-lg font-semibold hover:bg-amber-300 transition disabled:opacity-50"
              >
                {loading ? "..." : t("save")}
              </button>
            </div>
          )}

          {/* Address List */}
          <div className="space-y-3">
            {addresses.map((address) => (
              <div
                key={address.id}
                className="flex items-center justify-between p-4 bg-zinc-800 rounded-xl"
              >
                <div>
                  <p className="font-semibold text-zinc-100">
                    {address.street}, {address.city}
                  </p>
                  <p className="text-zinc-400 text-sm">
                    {address.country} • {address.phone}
                  </p>
                  {address.isDefault && (
                    <span className="text-xs bg-amber-400 text-black px-2 py-0.5 rounded-full mt-1 inline-block">
                      {t("default")}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!address.isDefault && (
                    <button
                      onClick={() => handleSetDefault(address.id)}
                      className="text-zinc-400 hover:text-amber-400 transition"
                      title={t("setDefault")}
                    >
                      <Check size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteAddress(address.id)}
                    className="text-zinc-400 hover:text-red-400 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
