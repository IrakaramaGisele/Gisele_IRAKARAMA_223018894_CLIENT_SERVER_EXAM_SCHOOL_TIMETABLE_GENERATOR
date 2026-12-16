
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

type RelatedItem = {
  id?: number;
  name?: string;
};

type Item = {
  id: number;
  name: string;
};

type Subject = {
  id: number;
  name: string;
  periods_per_week: number;
};

type Lesson = {
  id: number;
  day: string | number;
  period: number;
  class_name: string;
  teacher: RelatedItem | string | number;
  room: RelatedItem | string | number;
  subject: RelatedItem | string | number | null;
};

function getResponseItems(response: any): any[] {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  return [];
}

const dayNames: Record<string, string> = {
  "1": "Monday",
  "2": "Tuesday",
  "3": "Wednesday",
  "4": "Thursday",
  "5": "Friday",
};

function getDayName(day: string | number): string {
  const value = String(day);
  return dayNames[value] || value;
}

function getRelatedName(
  value: Lesson["teacher"] | Lesson["room"],
  items: Item[]
): string {
  if (typeof value === "object" && value !== null) {
    return value.name || `ID ${value.id ?? ""}`;
  }

  const item = items.find(
    (entry) => String(entry.id) === String(value)
  );

  return item?.name || String(value ?? "Not assigned");
}

function getSubjectName(
  value: Lesson["subject"],
  subjects: Subject[]
): string {
  if (typeof value === "object" && value !== null) {
    return value.name || `ID ${value.id ?? ""}`;
  }

  if (value === null || value === undefined || value === "") {
    return "Not assigned";
  }

  const subject = subjects.find(
    (entry) => String(entry.id) === String(value)
  );

  return subject?.name || `Subject #${value}`;
}

export default function SlotsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [teachers, setTeachers] = useState<Item[]>([]);
  const [rooms, setRooms] = useState<Item[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [dayFilter, setDayFilter] = useState("All");

  useEffect(() => {
    async function loadLessons() {
      try {
        setLoading(true);
        setError("");

        const [
          slotsResponse,
          teachersResponse,
          roomsResponse,
          subjectsResponse,
        ] = await Promise.all([
          apiFetch("/slots/"),
          apiFetch("/teachers/"),
          apiFetch("/rooms/"),
          apiFetch("/subjects/"),
        ]);

        setLessons(getResponseItems(slotsResponse) as Lesson[]);
        setTeachers(getResponseItems(teachersResponse) as Item[]);
        setRooms(getResponseItems(roomsResponse) as Item[]);
        setSubjects(getResponseItems(subjectsResponse) as Subject[]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load lessons. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadLessons();
  }, []);

  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      const teacher = getRelatedName(lesson.teacher, teachers);
      const room = getRelatedName(lesson.room, rooms);
      const subject = getSubjectName(lesson.subject, subjects);
      const day = getDayName(lesson.day);

      const matchesSearch = [
        lesson.class_name,
        subject,
        day,
        teacher,
        room,
        `Period ${lesson.period}`,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesDay =
        dayFilter === "All" || day === dayFilter;

      return matchesSearch && matchesDay;
    });
  }, [lessons, teachers, rooms, subjects, search, dayFilter]);

  const days = [
    "All",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Page Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-purple-700 to-violet-700 px-6 py-10 text-white shadow-xl sm:px-10">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-indigo-400/20" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-indigo-200">
                Timetable management
              </p>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Lessons
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
                View and manage the lessons scheduled for your school.
                Keep track of classes, subjects, teachers, rooms and lesson periods.
              </p>
            </div>

            <Link
              href="/slots/new"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              <span className="text-xl">+</span>
              Add New Lesson
            </Link>
          </div>
        </section>

        {/* Summary Cards */}
        <section className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Total lessons
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {loading ? "—" : lessons.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-2xl">
                📚
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Displayed lessons
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {loading ? "—" : filteredLessons.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-2xl">
                📅
              </div>
            </div>
          </div>
        </section>

        {/* Lessons Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  All scheduled lessons
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Search and filter the lessons in your timetable.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search lessons..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 sm:w-64"
                />

                <select
                  value={dayFilter}
                  onChange={(e) => setDayFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                >
                  {days.map((day) => (
                    <option key={day} value={day}>
                      {day === "All" ? "All days" : day}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading lessons...
              </p>
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Try again
              </button>
            </div>
          ) : filteredLessons.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
                📘
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {lessons.length === 0
                  ? "No lessons created yet"
                  : "No matching lessons"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                {lessons.length === 0
                  ? "Start building your school timetable by adding the first lesson."
                  : "Try changing your search or selected day."}
              </p>

              {lessons.length === 0 && (
                <Link
                  href="/slots/new"
                  className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white transition hover:bg-indigo-700"
                >
                  Add Your First Lesson
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Class</th>
                    <th className="px-6 py-4">Subject</th>
                    <th className="px-6 py-4">Day</th>
                    <th className="px-6 py-4">Period</th>
                    <th className="px-6 py-4">Teacher</th>
                    <th className="px-6 py-4">Room</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredLessons.map((lesson) => (
                    <tr
                      key={lesson.id}
                      className="transition hover:bg-indigo-50/40"
                    >
                      <td className="px-6 py-5">
                        <span className="font-bold text-slate-900">
                          {lesson.class_name}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-sm font-semibold text-purple-700">
                          {getSubjectName(lesson.subject, subjects)}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {getDayName(lesson.day)}
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-bold text-indigo-700">
                          Period {lesson.period}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {getRelatedName(lesson.teacher, teachers)}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {getRelatedName(lesson.room, rooms)}
                      </td>

                      <td className="px-6 py-5">
                        <Link
                          href={`/slots/${lesson.id}`}
                          className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-indigo-700"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && filteredLessons.length > 0 && (
            <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
              Showing {filteredLessons.length} of {lessons.length} lessons
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
