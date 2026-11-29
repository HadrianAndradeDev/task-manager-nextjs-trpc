import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { AppRouter } from "@/server/routers/_app";

// Shared by the server prefetch and the client hook so both produce the same
// query key, and the client picks up the hydrated data instead of refetching.
export function taskListOptions(trpc: TRPCOptionsProxy<AppRouter>) {
  return trpc.task.list.infiniteQueryOptions(
    {},
    { getNextPageParam: (lastPage) => lastPage.nextCursor },
  );
}
