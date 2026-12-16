
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

type Item = {
  id: number;
  name: string;
};

type Slot = {
  id: number;
  day: number;
  period: number;
  class_name: string;
  teacher: number | Item;
  room: number | Item;
  subject: number | Item | null;
};

const DAYS = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

const TIMES = [
  "",
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00",
];

const CARDS = [
  "bg-blue-50 border-blue-500",
  "bg-orange-50 border-orange-500",
  "bg-green-50 border-green-500",
  "bg-red-50 border-red-500",
  "bg-purple-50 border-purple-500",
  "bg-cyan-50 border-cyan-500",
];

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
    </svg>
  );
}

export default function GridPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [teachers, setTeachers] = useState<Item[]>([]);
  const [rooms, setRooms] = useState<Item[]>([]);
  const [subjects, setSubjects] = useState<Item[]>([]);

  const [role, setRole] = useState("");
  const [classFilter, setClassFilter] = useState("ALL");

  const [dragId, setDragId] = useState<number | null>(null);
  const [overCell, setOverCell] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [moveError, setMoveError] = useState("");
  const [moveOk, setMoveOk] = useState("");

  async function load() {
    setLoading(true);
    setError("");

    try {
      const me = await apiFetch("/me/");
      setRole(me.role);

      const [s, t, r, sub] = await Promise.all([
        apiFetch("/slots/"),
        apiFetch("/teachers/"),
        apiFetch("/rooms/"),
        apiFetch("/subjects/"),
      ]);

      setSlots(s);
      setTeachers(t);
      setRooms(r);
      setSubjects(sub);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const isAdmin = role === "admin";

  function getName(value: number | Item | null, list: Item[]) {
    if (value === null) return "Not assigned";

    if (typeof value === "object") {
      return value.name || "Not assigned";
    }

    return list.find((item) => item.id === value)?.name ?? `#${value}`;
  }

  function getSubjectName(subject: Slot["subject"]) {
    return getName(subject, subjects);
  }

  const classes = Array.from(
    new Set(slots.map((slot) => slot.class_name))
  ).sort();

  const cardColor = (className: string) =>
    CARDS[classes.indexOf(className) % CARDS.length];

  const visible = slots.filter(
    (slot) =>
      classFilter === "ALL" || slot.class_name === classFilter
  );

  async function drop(day: number, period: number) {
    setOverCell("");

    const id = dragId;
    setDragId(null);

    if (id === null || !isAdmin) return;

    const slot = slots.find((item) => item.id === id);

    if (!slot || (slot.day === day && slot.period === period)) return;

    setMoveError("");
    setMoveOk("");

    try {
      const updated = await apiFetch(`/slots/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ day, period }),
      });

      setSlots((previous) =>
        previous.map((item) => (item.id === id ? updated : item))
      );

      setMoveOk("Lesson moved successfully.");
    } catch (e: any) {
      setMoveError(e.message || "Could not move lesson.");
    }
  }

  async function remove(id: number) {
    if (!confirm("Are you sure you want to delete this lesson?")) return;

    setMoveError("");
    setMoveOk("");

    try {
      await apiFetch(`/slots/${id}/`, {
        method: "DELETE",
      });

      setSlots((previous) => previous.filter((item) => item.id !== id));

      setMoveOk("Lesson deleted successfully.");
    } catch (e: any) {
      setMoveError(e.message || "Could not delete lesson.");
    }
  }

  return (
    <div className="min-h-screen flex-1 bg-slate-50">

      {/* Banner */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl space-y-3 px-6 py-14 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-200">
            School Management System
          </p>

          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            Weekly Timetable
          </h1>

          <p className="mx-auto max-w-2xl text-blue-100">
            View subjects, teachers, classrooms and scheduled lessons
            throughout the school week. Admins can move lessons while
            the system prevents scheduling conflicts.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl space-y-6 px-6 py-8">

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          {role && (
            <span className="mr-auto rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
              {role}
            </span>
          )}

          {isAdmin && (
            <Link
              href="/slots/new"
              className="rounded-xl bg-slate-900 px-6 py-2.5 font-semibold text-white transition hover:bg-slate-700"
            >
              + Add Slot
            </Link>
          )}

          <button
            onClick={() => window.print()}
            className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Download / Print
          </button>

          <Link
            href="/slots"
            className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            List View
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
        )}

        {/* Error */}
        {!loading && error && (
          <div className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-5">
            <p className="text-red-700">Error: {error}</p>
            <button
              onClick={load}
              className="text-sm text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && slots.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No lessons yet.
          </div>
        )}

        {/* Weekly schedule */}
        {!loading && !error && (
          <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Weekly Schedule
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {isAdmin
                    ? "Drag lessons to move them or select an empty cell to add a lesson."
                    : "Read-only timetable."}
                </p>
              </div>

              <select
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-800 focus:border-blue-500 focus:outline-none"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
              >
                <option value="ALL">All Classes</option>
                {classes.map((className) => (
                  <option key={className} value={className}>
                    {className}
                  </option>
                ))}
              </select>
            </div>

            {moveError && (
              <div className="break-words rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                Could not complete: {moveError}
              </div>
            )}

            {moveOk && (
              <div className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">
                {moveOk}
              </div>
            )}

            <div className="overflow-x-auto">
              <div className="grid min-w-[1000px] grid-cols-[120px_repeat(5,minmax(170px,1fr))] gap-3">

                {/* Day headers */}
                <div className="rounded-xl bg-slate-100 py-4 text-center font-bold text-slate-700">
                  Time
                </div>

                {[1, 2, 3, 4, 5].map((day) => (
                  <div
                    key={day}
                    className="rounded-xl bg-slate-100 py-4 text-center font-bold text-slate-900"
                  >
                    {DAYS[day]}
                  </div>
                ))}

                {/* Periods */}
                {PERIODS.map((period) => (
                  <div key={period} className="contents">

                    <div className="rounded-xl bg-slate-100 p-4 text-center text-sm font-semibold text-slate-700">
                      <p className="text-xs text-slate-500">
                        Period {period}
                      </p>
                      {TIMES[period]}
                    </div>

                    {[1, 2, 3, 4, 5].map((day) => {
                      const key = `${day}-${period}`;

                      const cellSlots = visible.filter(
                        (slot) =>
                          Number(slot.day) === day &&
                          Number(slot.period) === period
                      );

                      if (cellSlots.length === 0) {
                        const base =
                          "flex min-h-28 items-center justify-center rounded-xl border-2 border-dashed text-sm transition-colors";

                        const over =
                          overCell === key
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-400";

                        const events = {
                          onDragOver: (e: React.DragEvent) => {
                            if (isAdmin) {
                              e.preventDefault();
                              setOverCell(key);
                            }
                          },
                          onDragLeave: () => setOverCell(""),
                          onDrop: () => drop(day, period),
                        };

                        return isAdmin ? (
                          <Link
                            key={key}
                            href={`/slots/new?day=${day}&period=${period}`}
                            {...events}
                            className={`${base} ${over} hover:border-blue-400 hover:text-blue-600`}
                          >
                            Click to add
                          </Link>
                        ) : (
                          <div
                            key={key}
                            className={`${base} ${over}`}
                          >
                            Free
                          </div>
                        );
                      }

                      return (
                        <div
                          key={key}
                          onDragOver={(e) => {
                            if (isAdmin) {
                              e.preventDefault();
                              setOverCell(key);
                            }
                          }}
                          onDragLeave={() => setOverCell("")}
                          onDrop={() => drop(day, period)}
                          className={`space-y-2 rounded-xl ${
                            overCell === key ? "bg-blue-50" : ""
                          }`}
                        >
                          {cellSlots.map((slot) => (
                            <div
                              key={slot.id}
                              draggable={isAdmin}
                              onDragStart={() => {
                                setDragId(slot.id);
                                setMoveError("");
                                setMoveOk("");
                              }}
                              onDragEnd={() => {
                                setDragId(null);
                                setOverCell("");
                              }}
                              className={`rounded-xl border-2 p-3 shadow-sm transition hover:shadow-md ${cardColor(
                                slot.class_name
                              )} ${isAdmin ? "cursor-grab" : ""}`}
                            >
                              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                {slot.class_name}
                              </p>

                              <p className="mt-1 text-base font-extrabold text-blue-900">
                                {getSubjectName(slot.subject)}
                              </p>

                              <div className="my-2 h-px bg-slate-200" />

                              <p className="text-sm font-semibold text-slate-700">
                                👩‍🏫 {getName(slot.teacher, teachers)}
                              </p>

                              <p className="mt-1 text-sm text-slate-600">
                                🏫 {getName(slot.room, rooms)}
                              </p>

                              <div className="mt-3 flex gap-2">
                                <Link
                                  href={`/slots/${slot.id}`}
                                  title={isAdmin ? "Edit" : "Details"}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                                >
                                  <EditIcon />
                                </Link>

                                {isAdmin && (
                                  <button
                                    onClick={() => remove(slot.id)}
                                    title="Delete"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                                  >
                                    <TrashIcon />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Legend */}
        {!loading && !error && slots.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-bold text-slate-900">
              Timetable Information
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Each lesson card displays the class, subject, assigned teacher
              and classroom. One period represents one teaching hour.
              Free periods are available for scheduling.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
