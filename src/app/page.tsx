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
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Tasks</h1>
      <HydrateClient>
        <TaskList />
      </HydrateClient>
    </main>
  );
}
