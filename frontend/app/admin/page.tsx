
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

type Statistics = {
  teachers: number;
  rooms: number;
  lessons: number;
};

function TeacherIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6" />
      <path d="M18 5.5a3 3 0 0 1 0 5.8" />
      <path d="M20 15c1.5.8 2.3 2.3 2.5 4" />
    </svg>
  );
}

function RoomIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7">
      <path d="M3 21V5l9-3 9 3v16" />
      <path d="M3 9h18M9 6v3m6-3v3M9 21v-6h6v6" />
    </svg>
  );
}

function LessonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7">
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 9h18m-13 4h3m-3 4h7" />
    </svg>
  );
}

function AnalyticsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7">
      <path d="M3 3v18h18" />
      <rect x="6" y="12" width="3.5" height="6" rx="1" />
      <rect x="11.5" y="8" width="3.5" height="10" rx="1" />
      <rect x="17" y="4" width="3.5" height="14" rx="1" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 transition-transform group-hover:translate-x-1">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export default function AdminPage() {
  const router = useRouter();

  const [stats, setStats] = useState<Statistics>({
    teachers: 0,
    rooms: 0,
    lessons: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.push("/login");
        return;
      }

      const me = await apiFetch("/me/");

      if (me.role !== "admin") {
        router.push("/grid");
        return;
      }

      const [teachers, rooms, lessons] = await Promise.all([
        apiFetch("/teachers/"),
        apiFetch("/rooms/"),
        apiFetch("/slots/"),
      ]);

      setStats({
        teachers: teachers.length,
        rooms: rooms.length,
        lessons: lessons.length,
      });
    } catch (e: any) {
      setError(e.message || "Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statisticCards = [
    {
      title: "Total Teachers",
      value: stats.teachers,
      description: "Registered teachers",
      icon: <TeacherIcon />,
      color: "bg-blue-50 text-blue-700",
      accent: "border-blue-500",
      href: "/teachers",
    },
    {
      title: "Total Classrooms",
      value: stats.rooms,
      description: "Available classrooms",
      icon: <RoomIcon />,
      color: "bg-emerald-50 text-emerald-700",
      accent: "border-emerald-500",
      href: "/rooms",
    },
    {
      title: "Scheduled Lessons",
      value: stats.lessons,
      description: "Lessons in the timetable",
      icon: <LessonIcon />,
      color: "bg-amber-50 text-amber-700",
      accent: "border-amber-500",
      href: "/grid",
    },
  ];

  const managementCards = [
    {
      title: "Add a New Lesson",
      description: "Assign a teacher, classroom, class and time slot.",
      href: "/slots",
      icon: "+",
      color: "bg-violet-100 text-violet-700",
    },
    {
      title: "Weekly Timetable",
      description: "View and organize the complete weekly schedule.",
      href: "/grid",
      icon: "▦",
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Manage Teachers",
      description: "Register, update and manage teacher information.",
      href: "/teachers",
      icon: "♙",
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "Manage Classrooms",
      description: "Manage the classrooms available for lessons.",
      href: "/rooms",
      icon: "▤",
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Teaching Hours Analytics",
      description:
        "Monitor weekly teaching periods and calculate each teacher's workload.",
      href: "/analytics/teaching-hours",
      icon: <AnalyticsIcon />,
      color: "bg-purple-100 text-purple-700",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-9 lg:px-8">

        {/* Welcome banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-900 via-purple-800 to-indigo-700 px-8 py-12 text-white shadow-xl md:px-12">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-violet-100">
              <span className="h-2 w-2 rounded-full bg-yellow-400" />
              Administrator Dashboard
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
              Manage Your School
              <br />
              Timetable with Ease
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-violet-100 md:text-lg">
              Welcome to your central management space. Organize lessons,
              manage teachers and classrooms, and keep your weekly timetable
              running smoothly.
            </p>

            <Link
              href="/slots"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-yellow-400 px-6 py-3.5 font-bold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-yellow-300"
            >
              <span className="text-xl">+</span>
              Create New Lesson
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[45px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-36 right-52 h-72 w-72 rounded-full border-[35px] border-white/10" />

          <div className="pointer-events-none absolute bottom-9 right-12 hidden rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm lg:block">
            <LessonIcon />
            <p className="mt-3 text-sm font-semibold text-violet-100">
              Smart scheduling
            </p>
            <p className="mt-1 text-xs text-violet-200">
              Organized in one place
            </p>
          </div>
        </section>

        {/* Statistics */}
        <section className="mt-11">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-violet-700">
                At a glance
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                System Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                A summary of your current school records.
              </p>
            </div>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-semibold">Could not load statistics</p>
              <p className="mt-1">{error}</p>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-3">
            {statisticCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className={`group rounded-2xl border border-slate-200 border-l-4 ${card.accent} bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">
                      {card.title}
                    </p>
                    <p className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
                      {loading ? "—" : card.value}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      {card.description}
                    </p>
                  </div>

                  <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${card.color}`}>
                    {card.icon}
                  </div>
                </div>
                <div className="mt-5 flex items-center gap-2 text-sm font-bold text-violet-700">
                  View details
                  <ArrowIcon />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Management section */}
        <section className="mt-12">
          <div className="mb-6">
            <p className="text-sm font-bold uppercase tracking-widest text-violet-700">
              System management
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Quick Access
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a section to manage your school's timetable.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {managementCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg"
              >
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl font-bold ${card.color}`}>
                  {card.icon}
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900 transition group-hover:text-violet-700">
                  {card.title}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {card.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-bold text-violet-700">
                  Open section
                  <ArrowIcon />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Information panel */}
        <section className="mt-10 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 p-7 md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-lg font-extrabold text-slate-900">
                School Timetable Generator
              </h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                Organize lessons by assigning teachers, classrooms and time
                slots. The system helps prevent scheduling conflicts and
                makes weekly timetable management easier.
              </p>
            </div>

            <Link
              href="/grid"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800"
            >
              View Timetable
              <ArrowIcon />
            </Link>
          </div>
        </section>

      </div>
    </main>
  );
}
