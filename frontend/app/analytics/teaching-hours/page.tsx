
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

type TeacherHours = {
  teacher_id: number;
  teacher: string;
  periods_per_week: number;
  hours_per_week: number;
};

export default function TeachingHoursPage() {
  const [data, setData] = useState<TeacherHours[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const result = await apiFetch("/analytics/teaching-hours/");
      setData(result);
    } catch (err: any) {
      setError(err.message || "Unable to load teaching hours.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const totalPeriods = data.reduce(
    (sum, teacher) => sum + teacher.periods_per_week,
    0
  );

  const totalHours = data.reduce(
    (sum, teacher) => sum + teacher.hours_per_week,
    0
  );

  const averageHours =
    data.length > 0 ? (totalHours / data.length).toFixed(1) : "0";

  const highestWorkload = data.reduce(
    (highest, teacher) =>
      teacher.hours_per_week > highest ? teacher.hours_per_week : highest,
    0
  );

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-9 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-900"
          >
            <span>←</span> Back to Admin Dashboard
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-violet-700">
                Performance and Workload
              </p>

              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
                Teaching Hours Analytics
              </h1>

              <p className="mt-3 max-w-2xl text-slate-500">
                Monitor teacher workloads and review the number of scheduled
                teaching periods and hours per week.
              </p>
            </div>

            <button
              onClick={loadAnalytics}
              disabled={loading}
              className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-violet-800 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh Data"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary cards */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Total Teachers
                </p>
                <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
                  {loading ? "—" : data.length}
                </h2>
                <p className="mt-2 text-xs text-slate-500">
                  Teachers with workload records
                </p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                👩‍🏫
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Weekly Periods
                </p>
                <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
                  {loading ? "—" : totalPeriods}
                </h2>
                <p className="mt-2 text-xs text-slate-500">
                  All scheduled periods combined
                </p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-2xl">
                📅
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Total Teaching Hours
                </p>
                <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
                  {loading ? "—" : totalHours}
                </h2>
                <p className="mt-2 text-xs text-slate-500">
                  Hours scheduled per week
                </p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-2xl">
                ⏱️
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Average Workload
                </p>
                <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
                  {loading ? "—" : averageHours}
                </h2>
                <p className="mt-2 text-xs text-slate-500">
                  Hours per teacher each week
                </p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-2xl">
                📊
              </div>
            </div>
          </div>

        </section>

        {/* Workload table */}
        <section className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Teacher Workload Report
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Weekly teaching hours for each registered teacher.
              </p>
            </div>

            <span className="w-fit rounded-full bg-violet-50 px-4 py-2 text-xs font-bold text-violet-700">
              {loading ? "Loading..." : `${data.length} Teachers`}
            </span>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading teaching analytics...
            </div>
          ) : data.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-lg font-bold text-slate-700">
                No workload data available
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Add scheduled lessons to see teacher workload analytics.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-bold">Teacher</th>
                    <th className="px-6 py-4 font-bold">Periods / Week</th>
                    <th className="px-6 py-4 font-bold">Hours / Week</th>
                    <th className="px-6 py-4 font-bold">Workload</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {data.map((teacher) => {
                    const percentage =
                      highestWorkload > 0
                        ? (teacher.hours_per_week / highestWorkload) * 100
                        : 0;

                    return (
                      <tr
                        key={teacher.teacher_id}
                        className="transition hover:bg-violet-50/40"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 font-bold text-violet-700">
                              {teacher.teacher
                                .split(" ")
                                .map((part) => part[0])
                                .slice(0, 2)
                                .join("")
                                .toUpperCase()}
                            </div>
                            <span className="font-bold text-slate-800">
                              {teacher.teacher}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-5 font-semibold text-slate-700">
                          {teacher.periods_per_week}
                        </td>

                        <td className="px-6 py-5">
                          <span className="font-extrabold text-slate-900">
                            {teacher.hours_per_week}
                          </span>
                          <span className="ml-1 text-xs text-slate-500">
                            hours
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-2.5 w-28 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-violet-600"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-500">
                              {Math.round(percentage)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Explanation */}
        <section className="mt-8 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 p-6">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
              💡
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900">
                How workload is calculated
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                The system counts the scheduled lessons assigned to each
                teacher. In this timetable, one scheduled period represents
                one teaching hour. Therefore, the number of periods per week
                equals the teaching hours per week. Free periods are not
                included.
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
