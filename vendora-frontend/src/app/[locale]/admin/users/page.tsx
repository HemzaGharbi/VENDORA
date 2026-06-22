"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface User {
  id: string;
  email: string;
  phone: string;
  role: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const t = useTranslations("admin");

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await api.get("/users");
        setUsers(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    void loadUsers();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    try {
      setDeletingId(id);
      await api.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "text-red-400 bg-red-400/10";
      case "VENDOR":
        return "text-blue-400 bg-blue-400/10";
      default:
        return "text-zinc-400 bg-zinc-400/10";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-amber-400 mb-8">{t("users")}</h1>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-800">
              <th className="text-left p-4 text-zinc-400 text-sm">Email</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Phone</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Role</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Date</th>
              <th className="text-left p-4 text-zinc-400 text-sm">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b border-zinc-800 hover:bg-zinc-800/50 transition"
              >
                <td className="p-4 text-zinc-100">{user.email}</td>
                <td className="p-4 text-zinc-300">{user.phone}</td>
                <td className="p-4">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-semibold ${getRoleColor(user.role)}`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="p-4 text-zinc-400 text-sm">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4">
                  <button
                    onClick={() => handleDelete(user.id)}
                    disabled={deletingId === user.id || user.role === "ADMIN"}
                    className="text-zinc-400 hover:text-red-400 transition disabled:opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
