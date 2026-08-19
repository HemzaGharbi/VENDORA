"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authApi } from "@/lib/auth";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { toast } from "sonner";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import BackToPreviewPage from "@/components/backButtom";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const RegisterSchema = z.object({
    email: z.email(t("invalidEmail")),
    phone: z.string().min(10, t("invalidPhone")),
    password: z.string().min(8, t("minPassword")),
    role: z.enum(["USER", "VENDOR"]),
  });

  type RegisterForm = z.infer<typeof RegisterSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<RegisterForm>({
    resolver: zodResolver(RegisterSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    try {
      const res = await authApi.register({
        ...data,
        phone: Number(data.phone),
      });

      if (res && res.access_token) {
        localStorage.setItem("auth-token", res.access_token);

        const me = await authApi.me();
        setAuth(me, res.access_token);
        toast.success("Account created successfully!");
        router.push(`/${locale}`);
      }
    } catch {
      toast.error(t("registerError"));
      setError("root", { message: t("registerError") });
    }
  };

  return (
    <div>
      <BackToPreviewPage />
      <div className="min-h-screen flex items-center justify-center text-black bg-white">
        <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-6">
            {t("register")}
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {t("email")}
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="email@example.com"
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("phone")}
              </label>
              <input
                {...register("phone")}
                type="text"
                placeholder="0552457896"
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("password")}
              </label>

              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-2"
              >
                {showPassword ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>

              {errors.password && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {errors.root && (
              <p className="text-red-500 text-sm text-center">
                {errors.root.message}
              </p>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">
                {t("AccountType")}
              </label>
              <select
                {...register("role")}
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                defaultValue={"USER"}
              >
                <option value="USER">{t("USER")}</option>
                <option value="VENDOR">{t("VENDOR")}</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
            >
              {isSubmitting ? "..." : t("register")}
            </button>
          </form>

          <p className="text-center text-sm mt-4 gap-2">
            {t("haveAccount")}{" "}
            <Link
              href={`/${locale}/login`}
              className="font-semibold p-4 underline"
            >
              {t("login")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
