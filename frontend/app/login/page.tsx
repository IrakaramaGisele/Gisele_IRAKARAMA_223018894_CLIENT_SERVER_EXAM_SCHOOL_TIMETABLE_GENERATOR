
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="16"
        rx="3"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M16 3V7M8 3V7M3 10H21"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8 14H8.01M12 14H12.01M16 14H16.01M8 17H8.01M12 17H12.01"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect users according to their account role.
  async function redirectByRole() {
    const user = await apiFetch("/me/");

    if (user.role === "admin") {
      router.replace("/admin");
    } else if (user.role === "teacher") {
      router.replace("/grid");
    } else {
      throw new Error("Your account role could not be identified.");
    }

    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          await redirectByRole();
        } else {
          setMessage(
            "Account created successfully. Please check your email to confirm your account."
          );

          setMode("login");
          setPassword("");
          setConfirmPassword("");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        await redirectByRole();
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100";

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 lg:grid-cols-2">

        {/* LEFT WELCOME SECTION */}
        <section className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-800 to-violet-900 p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-indigo-700 shadow-lg">
                <CalendarIcon />
              </div>

              <span className="max-w-[230px] text-xl font-extrabold leading-tight">
                School Timetable Generator
              </span>
            </div>

            <div className="mt-24">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-200">
                Welcome to your scheduling platform
              </p>

              <h1 className="mt-5 max-w-lg text-5xl font-extrabold leading-tight">
                Organize your school schedule with confidence.
              </h1>

              <p className="mt-6 max-w-md text-lg leading-8 text-indigo-100">
                Manage teachers, classrooms and lessons in one organized
                platform. Make school timetable management simpler.
              </p>
            </div>
          </div>

          <div className="relative z-10 rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
            <p className="text-lg font-semibold">
              Everything in one place.
            </p>
            <p className="mt-2 text-sm leading-6 text-indigo-100">
              Create schedules, manage resources and prevent timetable
              conflicts with ease.
            </p>
          </div>
        </section>

        {/* RIGHT AUTHENTICATION SECTION */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">

            {/* MOBILE LOGO */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-700 text-white shadow-md">
                <CalendarIcon />
              </div>

              <span className="text-lg font-extrabold leading-tight text-slate-900">
                School Timetable Generator
              </span>
            </div>

            <div>
              <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                {mode === "login" ? "Welcome back" : "Join us"}
              </span>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                {mode === "login"
                  ? "Sign in to your account"
                  : "Create your account"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {mode === "login"
                  ? "Enter your details to access your school timetable."
                  : "Fill in your details to get started with School Timetable Generator."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">

              {mode === "signup" && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Full name
                  </label>

                  <input
                    className={inputClass}
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email address
                </label>

                <input
                  className={inputClass}
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    className={`${inputClass} pr-20`}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Confirm password
                  </label>

                  <input
                    className={inputClass}
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {message && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign In →"
                    : "Create Account →"}
              </button>
            </form>

            <div className="mt-8 border-t border-slate-100 pt-7 text-center">
              <p className="text-sm text-slate-500">
                {mode === "login"
                  ? "Don't have an account?"
                  : "Already have an account?"}
              </p>

              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "signup" : "login");
                  setError("");
                  setMessage("");
                  setPassword("");
                  setConfirmPassword("");
                }}
                className="mt-2 font-bold text-indigo-600 hover:text-indigo-800"
              >
                {mode === "login"
                  ? "Create an account"
                  : "Sign in instead"}
              </button>
            </div>

            <p className="mt-10 text-center text-xs text-slate-400">
              © 2026 School Timetable Generator. All rights reserved.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
