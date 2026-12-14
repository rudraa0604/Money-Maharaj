"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="hi">
      <body className="flex min-h-screen items-center justify-center bg-warm-white px-4 text-center text-navy">
        <div className="max-w-md rounded-3xl border border-gold/30 bg-white p-8 shadow-gold-soft">
          <h1 className="text-2xl font-bold">Unable to load page</h1>
          <p className="mt-2 text-sm text-navy-soft">
            Please refresh or try again shortly.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      </body>
    </html>
  );
}
