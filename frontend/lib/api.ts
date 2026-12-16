
import { supabase } from "@/lib/supabase";

const API = `${process.env.NEXT_PUBLIC_API_URL}/api`;

export async function apiFetch(path: string, options: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  const res = await fetch(`${API}${cleanPath}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  let body: any = null;

  if (res.status !== 204) {
    try {
      body = await res.json();
    } catch {
      body = null;
    }
  }

  if (!res.ok) {
    let msg = "";

    if (body?.detail) {
      msg = body.detail;
    } else if (body && typeof body === "object") {
      msg = Object.entries(body)
        .map(([key, value]) => {
          const text = Array.isArray(value) ? value.join(" ") : String(value);
          return text;
        })
        .join(" ");
    }

    throw new Error(msg || `Request failed (${res.status})`);
  }

  return body;
}
