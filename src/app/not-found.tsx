import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-2 text-2xl font-semibold text-gray-900">Not found</h1>
      <p className="mb-6 text-sm text-gray-600">
        The page or task you are looking for does not exist.
      </p>
      <Link
        href="/"
        className="text-sm font-medium text-blue-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        Back to tasks
      </Link>
    </main>
  );
}
