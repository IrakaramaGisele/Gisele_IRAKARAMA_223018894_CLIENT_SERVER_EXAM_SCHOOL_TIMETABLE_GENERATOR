import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-7xl font-extrabold text-blue-600">404</h1>
      <p className="text-xl font-semibold text-slate-900">
        Sorry, we couldn&apos;t find that page.
      </p>
      <p className="text-slate-500">
        It may have been moved, or it isn&apos;t built yet.
      </p>
      <div className="flex gap-3">
        <Link
          href="/"
          className="px-6 py-2.5 rounded-full font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          Go home
        </Link>
        <Link
          href="/login"
          className="px-6 py-2.5 rounded-full font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 transition-colors"
        >
          Log in
        </Link>
      </div>
    </main>
  );
}