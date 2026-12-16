
"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

type UserRole = "admin" | "teacher";

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/slots", label: "Add Lesson" },
  { href: "/grid", label: "Weekly Grid" },
  { href: "/teachers", label: "Teachers" },
  { href: "/rooms", label: "Rooms" },
];

const teacherLinks = [
  { href: "/grid", label: "Weekly Grid" },
];

function AppHeaderContent() {
  const pathname = usePathname();
  const router = useRouter();

  const [role, setRole] = useState<UserRole | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRole() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          if (active) setRole(null);
          return;
        }

        const user = await apiFetch("/me/");

        if (!active) return;

        if (user.role === "admin" || user.role === "teacher") {
          setRole(user.role);
        } else {
          setRole(null);
        }
      } catch (error) {
        console.error("Role loading failed:", error);
        if (active) setRole(null);
      }
    }

    void loadRole();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setLoggingOut(false);
      setLogoutError("");

      if (!session) {
        setRole(null);
      } else if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        setRole(null);

        setTimeout(() => {
          void loadRole();
        }, 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setRole(null);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutError("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (
    pathname === "/" ||
    pathname.startsWith("/login") ||
    !role
  ) {
    return null;
  }

  const links = role === "admin" ? adminLinks : teacherLinks;
  const homeLink = role === "admin" ? "/admin" : "/grid";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-4">
        <a
          href={homeLink}
          className="flex items-center gap-3 text-2xl font-extrabold tracking-tight text-slate-900"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-base text-white">
            ST
          </span>
          School Timetable
        </a>

        <div className="flex flex-wrap items-center gap-2">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`rounded-full px-5 py-2.5 text-base font-bold transition-colors ${
                pathname === link.href
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
            >
              {link.label}
            </a>
          ))}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-full bg-red-50 px-5 py-2.5 text-base font-bold text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </nav>

      {logoutError && (
        <p className="mx-auto max-w-7xl px-6 pb-3 text-sm font-medium text-red-600">
          {logoutError}
        </p>
      )}
    </header>
  );
}

export default function AppHeader() {
  return (
    <Suspense fallback={null}>
      <AppHeaderContent />
    </Suspense>
  );
}
