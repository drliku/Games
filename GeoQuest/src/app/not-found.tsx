import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-md place-items-center px-4 text-center">
      <div>
        <p className="font-display text-6xl font-extrabold text-accent">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold">Lost at sea</h1>
        <p className="mt-2 text-muted">That page isn&apos;t on our map.</p>
        <Link href="/" className="mt-6 inline-block rounded-2xl bg-accent-3 px-5 py-3 font-semibold text-white">
          Back to the quizzes
        </Link>
      </div>
    </div>
  );
}
