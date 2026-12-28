// src/pages/auth/LoginPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { isAxiosError } from "axios";
import {
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Mountain,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { COMPANY_INFO, PATHS } from "@/constants";
import { BrandMark } from "@/components/common/BrandMark";
import type { LoginCredentials } from "@/types/auth";

// ---------------------------------------------------------------------------
// Validation schema
// ---------------------------------------------------------------------------

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(6, "Password must be at least 6 characters."),
});

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginCredentials) => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await login(values.email, values.password);

      navigate(PATHS.DASHBOARD, { replace: true });
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? (error.response?.data?.message ?? "Invalid email or password.")
        : "Something went wrong. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full bg-brand-ink font-sans lg:grid-cols-[1.25fr_1fr]">
      {/* Photo side */}
      <aside className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 bg-linear-to-br from-brand-slate-2 via-brand-slate to-brand-ink" />
        <Mountain className="absolute -right-24 -bottom-24 h-[36rem] w-[36rem] text-white/5" strokeWidth={0.5} aria-hidden />

        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-black/25 px-4 py-1.5 text-xs font-semibold tracking-widest text-white/90 uppercase backdrop-blur-md">
            <Mountain className="h-3.5 w-3.5" />
            Admin console
          </div>

          <div className="max-w-md">
            <p className="font-display text-4xl leading-[1.1] font-semibold tracking-tight text-white">
              Manage every trail, trek and traveller from one place.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              Pages, stories and enquiries for {COMPANY_INFO.name}.
            </p>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12">
        <div className="login-enter w-full max-w-sm">
          <div className="mb-10">
            <BrandMark />
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Sign in with your admin account to continue.
          </p>

          {errorMessage && (
            <div className="mt-6 flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 animate-wiggle">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="font-medium">{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-semibold tracking-wide text-slate-300">
                Email address
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  disabled={isSubmitting}
                  className={[
                    "peer w-full rounded-lg border bg-brand-slate py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition-colors",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    errors.email
                      ? "border-red-500/60 focus:border-red-400"
                      : "border-white/10 hover:border-white/20 focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/15",
                  ].join(" ")}
                  {...register("email")}
                />
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-500 transition-colors peer-focus:text-brand-blue" />
              </div>
              {errors.email && <p className="text-xs font-medium text-red-400">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-xs font-semibold tracking-wide text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  disabled={isSubmitting}
                  className={[
                    "peer w-full rounded-lg border bg-brand-slate py-3 pl-11 pr-11 text-sm text-white placeholder:text-slate-500 outline-none transition-colors",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    errors.password
                      ? "border-red-500/60 focus:border-red-400"
                      : "border-white/10 hover:border-white/20 focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/15",
                  ].join(" ")}
                  {...register("password")}
                />
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-500 transition-colors peer-focus:text-brand-blue" />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-500 transition-colors hover:text-slate-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
              {errors.password && <p className="text-xs font-medium text-red-400">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="group mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 py-3 text-sm font-bold text-brand-ink transition-colors hover:bg-[#6aa5ee] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <p className="mt-10 text-xs leading-relaxed text-slate-500">
            Restricted to authorised staff.
          </p>
        </div>
      </main>
    </div>
  );
}
