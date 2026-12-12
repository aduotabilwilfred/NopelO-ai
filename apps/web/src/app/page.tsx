import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-5xl font-extrabold tracking-tight">Learn ML from scratch by building.</h1>
      <p className="mt-4 text-lg text-muted">
        Practice the maths and code behind machine learning, from vectors to Transformers.
      </p>
      <p className="mt-8 text-sm text-muted">
        Development build. The first concept is live:
      </p>
      <Link
        href="/learn/vectors-and-geometry/dot-product"
        className="mt-3 inline-block rounded-xl border-2 border-outline bg-brand px-5 py-3 font-bold text-on no-underline shadow-hard"
      >
        Start with the dot product
      </Link>
    </main>
  );
}
