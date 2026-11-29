# Step 2: tRPC backend

Goal: a working tRPC API for tasks, wired into Next.js and React, with no UI changes yet.

## Shared schema: src/lib/task-schema.ts
- `taskInputSchema`: `title` is a string, trimmed, at least 1 character, message "Title is required". `description` is an optional string, trimmed. An empty description after trimming is stored as `undefined`.
- `Task` type: `id: number`, `title: string`, `description?: string`, `createdAt: number` (milliseconds).
- This file is imported by both server and client, so it must not import anything server-only.

## tRPC setup: src/server/trpc.ts
- `initTRPC` with an `errorFormatter` that adds `fieldErrors` to `error.data` when the error comes from input validation, shaped as `Record<string, string[]>` (for example `{ title: ["Title is required"] }`), and `null` otherwise.
- tRPC 11 with Zod 4 may not pass validation errors the same way older examples show. Check how the installed versions expose them and build `fieldErrors` from that. Do not guess.
- Export `router`, `publicProcedure` and `createCallerFactory`.

## Task router: src/server/routers/task.ts
Storage lives in this file. No separate data layer.
- A `Map<number, Task>` and an id counter, both stored on `globalThis` so they survive hot reload. Add a short comment saying why.
- `list`: input `{ cursor?: number | null }`. Returns `{ items: Task[], nextCursor: number | null }`, newest first (highest id first). Page size is a constant of 10 on the server. With a cursor, return tasks with an id lower than the cursor. Fetch 11 to know if there is a next page; `nextCursor` is the id of the last returned item, or `null` when there is no next page.
- `getById`: input `{ id }`. Returns the task, or `NOT_FOUND`.
- `create`: input `taskInputSchema`. Sets `id` from the counter and `createdAt` with `Date.now()`. Returns the task.
- `update`: input `taskInputSchema` plus `id`. Replaces title and description, keeps `id` and `createdAt`. `NOT_FOUND` if the task does not exist. Returns the task.
- `delete`: input `{ id }`. `NOT_FOUND` if the task does not exist. Returns `{ id }`.
- Every `id` input is a positive integer. `NOT_FOUND` messages say which id was not found.

## App router and HTTP route
- `src/server/routers/_app.ts`: `appRouter` with `task`, and `export type AppRouter`.
- `src/app/api/trpc/[trpc]/route.ts`: fetch adapter handling GET and POST.

## React wiring, using @trpc/tanstack-react-query (follow the official tRPC guide for React Server Components)
- `src/trpc/query-client.ts`: `makeQueryClient` with `staleTime` of 30 seconds, so data that came from the server is not fetched again right after hydration.
- `src/trpc/client.tsx`: client provider with `QueryClientProvider` and the tRPC provider, using `httpBatchLink` to `/api/trpc`.
- `src/trpc/server.tsx`: server-only. Query client cached per request, and a tRPC options proxy that calls the router directly, without HTTP. Export what a Server Component needs to prefetch and hydrate.
- Wrap the app with the client provider in `src/app/layout.tsx`.

## Check before opening the PR
With `npm run dev` running, call the API over HTTP (curl or fetch) and paste the results in your report:
1. Create a task with a valid title: returns the task with `id` and `createdAt`.
2. Create with an empty title and with "   ": 400 with `fieldErrors.title`.
3. Update and delete with an id that does not exist: 404 with the id in the message.
4. Create 12 tasks, then list: 10 items and a `nextCursor`. Listing with that cursor returns the remaining tasks and `nextCursor: null`. No task repeats or is missing.
5. Update a task: title and description change, `createdAt` does not.

## Out of scope
Any UI change. Seed data (Step 5).
