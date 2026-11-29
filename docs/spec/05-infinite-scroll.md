# Step 5: Infinite scroll and seed data

Goal: the list loads more tasks as the user scrolls, and the app starts with fictional tasks so this can be seen right away.

## Seed data: src/server/seed.ts
- 25 fictional tasks, created when the store is first created (inside the same `globalThis` initialization). Ids 1 to 25, and the counter continues from 26.
- `createdAt` spaced one hour apart, with the newest one at server start.
- Plain, realistic titles for a work task list. Some tasks with a description, some without. No real people, companies or brands.
- Seeding is on by default. `SEED_TASKS=false` starts with an empty list. Add a short comment saying why the seed exists: without it, the infinite scroll is not visible until someone creates more than 10 tasks.

## Infinite scroll in the task list
- Render the tasks of all loaded pages, in order.
- An invisible element at the end of the list, watched with `IntersectionObserver` inside a `useEffect`. When it becomes visible and there is a next page and no page is being fetched, call `fetchNextPage`. Disconnect the observer on cleanup.
- While the next page loads, show "Loading more..." under the list.
- If loading the next page fails, show the error message and a "Try again" button that calls `fetchNextPage`.
- When there are no more pages, show nothing extra.
- The first page still comes from the server (SSR), as in Step 3.

## Check before opening the PR
1. With seed on: the page source has the 10 newest tasks (ids 25 to 16).
2. Scroll down: ids 15 to 6 load, then 5 to 1. No task repeats or is missing, and there is exactly one request per page.
3. Delete a task from the second page: it disappears and no other task goes missing.
4. Create a task: it shows first in the list with id 26.
5. With `SEED_TASKS=false`: the page shows "No tasks yet."
6. No hydration warning in the console.

## Out of scope
README and any polish (Step 6).
