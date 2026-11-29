# Step 3: Task list with SSR and delete

Goal: the home page lists tasks rendered on the server, and each task can be deleted from the list with feedback.

## Query options in one place
- Build the list query options with `trpc.task.list.infiniteQueryOptions` and `getNextPageParam` returning `nextCursor`. Define them once and use the same definition on the server and the client, so both use the same query key and the client reuses the server data instead of fetching again.
- Show only the first page in this step. Loading more pages is Step 5.

## Server: src/app/page.tsx
- Server Component with `export const dynamic = "force-dynamic"`. Add a short comment: without it, Next.js renders the page once at build time (static), and in-memory data would never show up.
- Await the prefetch of the first page, so the HTML already contains the tasks. Wrap the client list with `HydrateClient`.

## Client: task list component
- Reads the list with `useInfiniteQuery` and the shared options.
- Each row shows the title, the description when there is one, and the creation date.
- Empty state: "No tasks yet."
- If the list query fails, show an error message instead of the list.

## Date format: src/lib/format-date.ts
- `Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo", timeZoneName: "short" })`, for example "Nov 29, 2026, 11:00 PM GMT-3".
- The timezone is fixed so the server and the browser produce the same text and there is no hydration mismatch. Add a short comment saying this.

## Delete
- Each row has a Delete button that calls `task.delete`.
- While that task is being deleted, its button is disabled and reads "Deleting...". Other rows stay usable.
- On success, invalidate the list query so it is fetched again, and show "Task deleted".
- On error, show the error message from the server.

## Feedback message
- A small message area at the top of the list, built with `useState`. No toast library.
- Success and error look different (neutral or green for success, red for error), without being loud.
- It disappears after 4 seconds and is announced to screen readers with `aria-live="polite"`.

## Layout
- Follow the UI rules in CLAUDE.md. A page heading "Tasks" and a simple list of rows with borders or dividers.
- Long titles and descriptions, including a single word with no spaces, must wrap and never overflow the layout.

## Check before opening the PR
Create a few tasks over HTTP first, since there is no seed data yet. Then report:
1. View the page source (not devtools): the task titles are in the HTML.
2. With JavaScript disabled in the browser, the list still shows.
3. No hydration warning in the browser console.
4. Delete a task: the button shows "Deleting...", the task leaves the list and "Task deleted" shows, then hides after 4 seconds.
5. Delete a task that was already deleted in another tab: the error message shows and the list refreshes.
6. A title with 300 characters and no spaces wraps inside the row.

## Out of scope
Create and edit pages and their links (Step 4). Loading more pages and seed data (Step 5).
