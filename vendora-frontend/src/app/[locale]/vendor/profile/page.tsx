"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { userApi } from "@/lib/user";
import { toast } from "sonner";
import { User, Lock, Eye, EyeOff } from "lucide-react";

export default function VendorProfilePage() {
  const { user, setAuth, token } = useAuthStore();

  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState(() => user?.email ?? "");
  const [phone, setPhone] = useState(() => user?.phone ?? "");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      await userApi.updateProfile({ email, phone: Number(phone) });
      if (user && token) {
        setAuth({ ...user, email, phone }, token);
      }
      toast.success("Profile updated successfully");
      setEditing(false);
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      setLoading(true);
      await userApi.changePassword({ oldPassword, newPassword });
      toast.success("Password changed successfully");
      setChangingPassword(false);
      setOldPassword("");
      setNewPassword("");
    } catch {
      toast.error("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-amber-400">Profile</h1>

      {/* Profile Info */}
      <div className="bg-white border border-zinc-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center">
              <User size={20} className="text-black" />
            </div>
            <h2 className="text-xl font-semibold">Account Info</h2>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="text-sm text-amber-400 hover:text-amber-300 transition"
          >
            {editing ? "Cancel" : "Edit"}
          </button>
        </div>

        {editing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-700 mb-1">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-700 mb-1">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <button
              onClick={handleUpdateProfile}
              disabled={loading}
              className="bg-amber-400 text-black px-6 py-2 rounded-lg font-semibold hover:bg-amber-300 transition disabled:opacity-50"
            >
              {loading ? "..." : "Save Changes"}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-zinc-700">Email</span>
              <span>{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-700">Phone</span>
              <span>{user.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-700">Role</span>
              <span className="text-amber-400">{user.role}</span>
            </div>
          </div>
        )}
      </div>

      {/* Change Password */}
      <div className="bg-white border border-zinc-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <Lock size={20} className="text-amber-400" />
            </div>
            <h2 className="text-xl font-semibold">Change Password</h2>
          </div>
          <button
            onClick={() => setChangingPassword(!changingPassword)}
            className="text-sm text-amber-400 hover:text-amber-300 transition"
          >
            {changingPassword ? "Cancel" : "Edit"}
          </button>
        </div>

        {changingPassword && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-700 mb-1">
                Old Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full bg-white border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <div>
              <button
                type="button"
                className="absolute right-10 text-zinc-700 hover:text-zinc-700 transition"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              <label className="block text-sm text-zinc-700 mb-1">
                New Password
              </label>

              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-white border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <button
              onClick={handleChangePassword}
              disabled={loading}
              className="bg-amber-400 text-black px-6 py-2 rounded-lg font-semibold hover:bg-amber-300 transition disabled:opacity-50"
            >
              {loading ? "..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
