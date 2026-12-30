import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-bold text-gray-900">Page introuvable</h1>
      <Link
        href="/"
        className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-full hover:bg-indigo-700 transition-colors"
      >
        Retour au portfolio
      </Link>
    </main>
  );
}
