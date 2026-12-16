
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

type Item = {
  id: number;
  name: string;
};

type Subject = {
  id: number;
  name: string;
  periods_per_week: number;
};

const days = [
  { id: 1, name: "Monday" },
  { id: 2, name: "Tuesday" },
  { id: 3, name: "Wednesday" },
  { id: 4, name: "Thursday" },
  { id: 5, name: "Friday" },
];

const periods = [1, 2, 3, 4, 5, 6, 7, 8];

export default function NewSlotPage() {
  const router = useRouter();

  const [teachers, setTeachers] = useState<Item[]>([]);
  const [rooms, setRooms] = useState<Item[]>([]);
  const [classes, setClasses] = useState<Item[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [day, setDay] = useState("1");
  const [period, setPeriod] = useState("1");
  const [teacher, setTeacher] = useState("");
  const [room, setRoom] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadFormData() {
      try {
        const user = await apiFetch("/me/");

        if (user.role !== "admin") {
          router.replace("/grid");
          return;
        }

        const [
          teacherData,
          roomData,
          subjectData,
          classData,
        ] = await Promise.all([
          apiFetch("/teachers/"),
          apiFetch("/rooms/"),
          apiFetch("/subjects/"),
          apiFetch("/classes/"),
        ]);

        if (!active) return;

        const teacherList = Array.isArray(teacherData)
          ? teacherData
          : teacherData?.results ?? [];

        const roomList = Array.isArray(roomData)
          ? roomData
          : roomData?.results ?? [];

        const subjectList = Array.isArray(subjectData)
          ? subjectData
          : subjectData?.results ?? [];

        const classList = Array.isArray(classData)
          ? classData
          : classData?.results ?? [];

        setTeachers(teacherList);
        setRooms(roomList);
        setSubjects(subjectList);
        setClasses(classList);

        if (classList.length > 0) {
          setClassName(String(classList[0].name));
        }

        if (teacherList.length > 0) {
          setTeacher(String(teacherList[0].id));
        }

        if (roomList.length > 0) {
          setRoom(String(roomList[0].id));
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load the form. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadFormData();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");

    if (
      !className ||
      !classes.some((item) => item.name === className) ||
      !subject ||
      !teacher ||
      !room
    ) {
      setError("Please complete all fields before submitting.");
      return;
    }

    setSaving(true);

    try {
      await apiFetch("/slots/", {
        method: "POST",
        body: JSON.stringify({
          day: Number(day),
          period: Number(period),
          class_name: className,
          subject: Number(subject),
          teacher: Number(teacher),
          room: Number(room),
        }),
      });

      router.push("/slots");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create the lesson. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Preparing lesson form...
          </p>
        </div>
      </main>
    );
  }

  if (
    error &&
    teachers.length === 0 &&
    rooms.length === 0
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-lg rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Unable to load the form
          </h2>
          <p className="mt-3 text-sm text-red-600">{error}</p>
          <Link
            href="/slots"
            className="mt-6 inline-flex rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700"
          >
            Back to lessons
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* Page heading */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-purple-700 to-violet-700 px-6 py-10 text-white shadow-xl sm:px-10">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />

          <div className="relative">
            <Link
              href="/slots"
              className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-200 transition hover:text-white"
            >
              ← Back to lessons
            </Link>

            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-indigo-200">
              Timetable management
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Add New Lesson
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
              Organize classes, subjects, teachers and classrooms
              to build your school timetable.
            </p>
          </div>
        </section>

        {/* Main form */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
            <h2 className="text-xl font-extrabold text-slate-900">
              Lesson information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Complete all the sections below to schedule a lesson.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8 p-6 sm:p-8">

            {/* SECTION 1: CLASS AND SUBJECT */}
            <section>
              <div className="mb-5">
                <h3 className="text-base font-extrabold text-slate-900">
                  1. Class and subject
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Select the class and the subject to be taught.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="className"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Class name
                  </label>

                  <select
                    id="className"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    required
                    disabled={classes.length === 0}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100"
                  >
                    <option value="">Select a class</option>

                    {classes.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  {classes.length === 0 && (
                    <p className="mt-2 text-xs text-amber-600">
                      No classes available. Check the Classes table.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Subject
                  </label>

                  <select
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="">Select a subject</option>

                    {subjects.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.periods_per_week} periods/week)
                      </option>
                    ))}
                  </select>

                  {subjects.length === 0 && (
                    <p className="mt-2 text-xs text-amber-600">
                      No subjects available. Add subjects first.
                    </p>
                  )}
                </div>

              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* SECTION 2: SCHEDULE */}
            <section>
              <div className="mb-5">
                <h3 className="text-base font-extrabold text-slate-900">
                  2. Schedule
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Choose the day and period for this lesson.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="day"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Day
                  </label>

                  <select
                    id="day"
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    {days.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="period"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Period
                  </label>

                  <select
                    id="period"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    {periods.map((item) => (
                      <option key={item} value={item}>
                        Period {item}
                      </option>
                    ))}
                  </select>
                </div>

              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* SECTION 3: TEACHER AND ROOM */}
            <section>
              <div className="mb-5">
                <h3 className="text-base font-extrabold text-slate-900">
                  3. Staff and classroom
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Assign a teacher and a classroom for this lesson.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="teacher"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Teacher
                  </label>

                  <select
                    id="teacher"
                    value={teacher}
                    onChange={(e) => setTeacher(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="">Select a teacher</option>

                    {teachers.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  {teachers.length === 0 && (
                    <p className="mt-2 text-xs text-amber-600">
                      No teachers available. Add a teacher first.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="room"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Room
                  </label>

                  <select
                    id="room"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="">Select a room</option>

                    {rooms.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  {rooms.length === 0 && (
                    <p className="mt-2 text-xs text-amber-600">
                      No rooms available. Add a room first.
                    </p>
                  )}
                </div>

              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* SECTION 4: CONFLICT PROTECTION */}
            <section className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
              <div className="flex gap-3">
                <span className="text-xl">🛡️</span>

                <div>
                  <h3 className="text-sm font-extrabold text-indigo-900">
                    4. Scheduling conflict protection
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-indigo-800">
                    The system checks whether the selected teacher or
                    room is already assigned to another lesson during
                    the same day and period.
                  </p>
                </div>
              </div>
            </section>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            {/* FORM ACTIONS */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">

              <Link
                href="/slots"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={
                  saving ||
                  teachers.length === 0 ||
                  rooms.length === 0 ||
                  subjects.length === 0 ||
                  classes.length === 0
                }
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:from-indigo-700 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Creating lesson..." : "Create Lesson"}
              </button>

            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
