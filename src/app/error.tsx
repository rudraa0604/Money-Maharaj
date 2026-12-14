"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-warm-white px-4 py-16 text-center">
      <div className="max-w-md rounded-3xl border border-gold/30 bg-surface p-8 shadow-gold-soft">
        <h1 className="font-heading text-2xl font-bold text-navy">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-navy-soft">
          Please try again or return to the home page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-btn-primary px-5 py-2.5 text-sm font-semibold text-on-btn-primary hover:opacity-90 cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/hi"
            className="rounded-xl border border-gold/35 bg-warm-white px-5 py-2.5 text-sm font-semibold text-navy hover:bg-cream-alt"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
