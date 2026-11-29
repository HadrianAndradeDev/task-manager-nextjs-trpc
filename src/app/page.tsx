import Link from "next/link";
import { TaskList } from "@/components/task-list";
import { getQueryClient, HydrateClient, trpc } from "@/trpc/server";
import { taskListOptions } from "@/trpc/task-list-options";

// Without this, Next.js renders the page once at build time as static HTML,
// and tasks kept in memory would never show up.
export const dynamic = "force-dynamic";

export default async function Home() {
  await getQueryClient().prefetchInfiniteQuery(taskListOptions(trpc));

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900">Tasks</h1>
        <Link
          href="/tasks/new"
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          New task
        </Link>
      </div>
      <HydrateClient>
        <TaskList />
      </HydrateClient>
    </main>
  );
}
