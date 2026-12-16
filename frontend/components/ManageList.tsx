"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { apiFetch } from "@/lib/api";

type Item = { id: number; name: string };

export default function ManageList({
  title,
  path,
  singular,
}: {
  title: string;
  path: string;
  singular: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [role, setRole] = useState("");
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.push("/login");
        return;
      }
      const me = await apiFetch("/me/");
      setRole(me.role);
      setItems(await apiFetch(path));
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setActionError("");
    setSaving(true);
    try {
      const created = await apiFetch(path, {
        method: "POST",
        body: JSON.stringify({ name: newName.trim() }),
      });
      setItems((prev) => [...prev, created]);
      setNewName("");
    } catch (e: any) {
      setActionError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveEdit(id: number) {
    setActionError("");
    try {
      const updated = await apiFetch(`${path}${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ name: editName.trim() }),
      });
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setEditId(null);
    } catch (e: any) {
      setActionError(e.message);
    }
  }

  async function remove(id: number) {
    if (!confirm(`Delete this ${singular}?`)) return;
    setActionError("");
    try {
      await apiFetch(`${path}${id}/`, { method: "DELETE" });
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (e: any) {
      setActionError(e.message);
    }
  }

  const isAdmin = role === "admin";
  const field =
    "px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:border-blue-500 focus:outline-none";

  return (
    <main className="max-w-3xl w-full mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {title}
          </h1>
          {role && (
            <span className="text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded-full bg-blue-100 text-blue-800">
              {role}
            </span>
          )}
        </div>
        <Link
          href="/slots"
          className="text-blue-700 font-semibold hover:underline"
        >
          ← Back to slots
        </Link>
      </div>

      {isAdmin && (
        <form onSubmit={add} className="flex gap-3">
          <input
            className={`${field} flex-1`}
            placeholder={`New ${singular} name`}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {saving ? "Adding..." : "Add"}
          </button>
        </form>
      )}

      {actionError && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700 text-sm break-words">
          {actionError}
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 rounded-xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="border border-red-300 bg-red-50 rounded-xl p-5 space-y-2">
          <p className="text-red-700">Error: {error}</p>
          <button onClick={load} className="underline text-sm text-red-700">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="border border-dashed border-slate-300 bg-white rounded-2xl p-10 text-center text-slate-500">
          No {title.toLowerCase()} yet.{" "}
          {isAdmin ? "Add the first one above." : ""}
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {items.map((i) => (
            <li key={i.id} className="px-5 py-4 flex items-center gap-4">
              {editId === i.id ? (
                <>
                  <input
                    className={`${field} flex-1`}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                  <button
                    onClick={() => saveEdit(i.id)}
                    className="px-5 py-2 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditId(null)}
                    className="text-sm font-semibold text-slate-600 hover:underline"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span className="flex-1 font-medium text-slate-900">
                    {i.name}
                  </span>
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => {
                          setEditId(i.id);
                          setEditName(i.name);
                          setActionError("");
                        }}
                        className="text-sm font-semibold text-blue-700 hover:underline mr-2"
                      >
                        Rename
                      </button>
                      <button
                        onClick={() => remove(i.id)}
                        className="px-5 py-2 rounded-full border border-red-500 text-red-600 hover:bg-red-600 hover:text-white text-sm font-semibold transition-colors"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}