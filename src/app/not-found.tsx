import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-warm-white px-4 py-16 text-center">
      <div className="max-w-md rounded-3xl border border-gold/30 bg-surface p-8 shadow-gold-soft">
        <p className="text-sm font-bold text-gold">404</p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-navy">
          Page not found / पृष्ठ नहीं मिला
        </h1>
        <p className="mt-2 text-sm text-navy-soft">
          The page you requested could not be found.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/hi"
            className="rounded-xl bg-btn-primary px-5 py-2.5 text-sm font-semibold text-on-btn-primary hover:opacity-90"
          >
            हिंदी होम
          </Link>
          <Link
            href="/en"
            className="rounded-xl border border-gold/35 bg-warm-white px-5 py-2.5 text-sm font-semibold text-navy hover:bg-cream-alt"
          >
            English Home
          </Link>
        </div>
      </div>
    </div>
  );
}
