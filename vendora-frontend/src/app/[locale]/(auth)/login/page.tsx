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

export default function LoginPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const LoginSchema = z.object({
    email: z.string().email(t("invalidEmail")),
    password: z.string().min(8, t("minPassword")),
  });

  type LoginForm = z.infer<typeof LoginSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginForm>({
    resolver: zodResolver(LoginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      const res = await authApi.login(data);

      if (res && res.access_token) {
        localStorage.setItem("auth-token", res.access_token);

        const me = await authApi.me();

        setAuth(me, res.access_token);
        toast.success("Welcome back!");

        if (me && me.role === "ADMIN") {
          router.push(`/${locale}/admin`);
        } else {
          router.push(`/${locale}`);
        }
        return;
      }
    } catch {
      toast.error(t("loginError"));
      setError("root", { message: t("loginError") });
    }
  };

  return (
    <div className="">
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-6">{t("login")}</h1>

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
                {t("password")}
              </label>
              <div className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-83"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className=""
                >
                  {showPassword ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              </div>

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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
            >
              {isSubmitting ? "..." : t("login")}
            </button>
          </form>

          <p className="text-center text-sm mt-4">
            {t("noAccount")}{" "}
            <Link
              href={`/${locale}/register`}
              className="font-semibold underline"
            >
              {t("register")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
