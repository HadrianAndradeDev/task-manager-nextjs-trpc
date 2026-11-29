import {
  defaultShouldDehydrateQuery,
  QueryClient,
} from "@tanstack/react-query";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data prefetched on the server would otherwise be refetched as soon
        // as the client hydrates.
        staleTime: 30 * 1000,
      },
      dehydrate: {
        // Lets a Server Component start a prefetch without awaiting it.
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
      },
    },
  });
}
