import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-slate-600">
        We couldn&apos;t find the page you were looking for.
      </p>
      <Link href="/" className="mt-4 inline-block underline">
        Back to Home →
      </Link>
    </section>
  );
}
