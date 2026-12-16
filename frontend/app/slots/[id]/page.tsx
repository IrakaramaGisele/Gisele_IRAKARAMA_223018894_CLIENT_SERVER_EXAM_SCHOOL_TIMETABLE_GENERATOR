
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

type Item = { id: number; name: string };
type Subject = {
  id: number;
  name: string;
  periods_per_week: number;
};

const DAYS = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function SlotDetailContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [role, setRole] = useState("");
  const [teachers, setTeachers] = useState<Item[]>([]);
  const [rooms, setRooms] = useState<Item[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [day, setDay] = useState("1");
  const [period, setPeriod] = useState("1");
  const [className, setClassName] = useState("");
  const [teacher, setTeacher] = useState("");
  const [room, setRoom] = useState("");
  const [subject, setSubject] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const me = await apiFetch("/me/");
        setRole(me.role);

        const [s, t, r, sub] = await Promise.all([
          apiFetch(`/slots/${id}/`),
          apiFetch("/teachers/"),
          apiFetch("/rooms/"),
          apiFetch("/subjects/"),
        ]);

        setTeachers(t);
        setRooms(r);
        setSubjects(sub);

        setDay(String(s.day));
        setPeriod(String(s.period));
        setClassName(s.class_name);
        setTeacher(String(s.teacher));
        setRoom(String(s.room));
        setSubject(s.subject ? String(s.subject) : "");
      } catch (e: any) {
        setLoadError(e.message || "Could not load this slot");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await apiFetch(`/slots/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          day: Number(day),
          period: Number(period),
          class_name: className,
          teacher: Number(teacher),
          room: Number(room),
          subject: Number(subject),
        }),
      });

      setMessage("Changes saved.");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this slot? This cannot be undone.")) return;

    setError("");

    try {
      await apiFetch(`/slots/${id}/`, { method: "DELETE" });
      router.push("/slots");
    } catch (e: any) {
      setError(e.message);
    }
  }

  const name = (list: Item[], i: string) =>
    list.find((x) => String(x.id) === i)?.name ?? `#${i}`;

  const subjectName =
    subjects.find((s) => String(s.id) === subject)?.name ?? "Not assigned";

  const input =
    "w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 focus:border-blue-500 focus:outline-none";

  const label = "block text-sm font-semibold text-slate-700 mb-2";

  if (loading)
    return (
      <main className="max-w-3xl w-full mx-auto px-6 py-8">
        <div className="h-72 rounded-3xl bg-slate-200 animate-pulse" />
      </main>
    );

  if (loadError)
    return (
      <main className="max-w-3xl w-full mx-auto px-6 py-8 space-y-4">
        <div className="border border-red-300 bg-red-50 rounded-xl p-6">
          <p className="text-red-700">Error: {loadError}</p>
        </div>
        <Link href="/slots" className="text-blue-700 font-semibold hover:underline">
          ← Back to slots
        </Link>
      </main>
    );

  const isAdmin = role === "admin";

  return (
    <main className="max-w-3xl w-full mx-auto px-6 py-8 space-y-6">
      <Link
        href="/slots"
        className="text-blue-700 font-semibold hover:underline"
      >
        ← Back to slots
      </Link>

      <div className="flex items-center gap-4 flex-wrap">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Slot <span className="text-blue-600">#{id}</span>
        </h1>
        <span className="text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded-full bg-blue-100 text-blue-800">
          {role}
        </span>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm grid grid-cols-2 md:grid-cols-5 gap-6">
        <div>
          <p className="text-sm text-slate-500">When</p>
          <p className="text-lg font-bold mt-1 text-slate-900">
            {DAYS[Number(day)]}, period {period}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Class</p>
          <p className="mt-1">
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-semibold">
              {className}
            </span>
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Subject</p>
          <p className="text-lg font-bold mt-1 text-slate-900">
            {subjectName}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Teacher</p>
          <p className="text-lg font-bold mt-1 text-slate-900">
            {name(teachers, teacher)}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Room</p>
          <p className="text-lg font-bold mt-1 text-slate-900">
            {name(rooms, room)}
          </p>
        </div>
      </div>

      {!isAdmin ? (
        <p className="text-sm text-slate-500">
          You have read-only access. Only administrators can change lessons.
        </p>
      ) : (
        <>
          <form
            onSubmit={handleSave}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
          >
            <h2 className="text-xl font-bold text-slate-900">Edit lesson</h2>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={label}>Day</label>
                <select
                  className={input}
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                >
                  {[1, 2, 3, 4, 5].map((d) => (
                    <option key={d} value={d}>
                      {DAYS[d]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={label}>Period (1 to 8)</label>
                <input
                  className={input}
                  type="number"
                  min={1}
                  max={8}
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={label}>Class</label>
                <input
                  className={input}
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={label}>Subject</label>
                <select
                  className={input}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                >
                  <option value="">Select a subject</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.periods_per_week} periods/week)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={label}>Teacher</label>
                <select
                  className={input}
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value)}
                  required
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={label}>Room</label>
                <select
                  className={input}
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  required
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700 text-sm break-words">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-green-800 text-sm">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 rounded-full font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>

          <div className="rounded-3xl border border-red-200 bg-white p-6 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-lg font-bold text-red-600">Danger zone</h2>
              <p className="text-sm text-slate-500">
                Deleting removes this lesson from the timetable.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDelete}
              className="px-6 py-3 rounded-full font-semibold border border-red-500 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
            >
              Delete lesson
            </button>
          </div>
        </>
      )}
    </main>
  );
}

export default function SlotDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-3xl w-full mx-auto px-6 py-8">
          <div className="h-72 rounded-3xl bg-slate-200 animate-pulse" />
        </main>
      }
    >
      <SlotDetailContent />
    </Suspense>
  );
}
