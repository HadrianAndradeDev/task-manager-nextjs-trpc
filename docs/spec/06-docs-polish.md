# Step 6: README and polish

## Favicon
Browsers request `/favicon.ico` on every site, and since Step 1 removed it, every page load logs a 404 in the console. In `src/app/layout.tsx`, declare an empty icon in the metadata (`icons: { icon: "data:," }`) so the browser does not request one. Add a short comment saying why.

## Accessible names for row actions
Every row has buttons that are only called "Edit" and "Delete", so a screen reader user cannot tell which task each one belongs to. Keep the visible text as it is, and give each one an accessible name that includes the task title, for example "Delete task: Review open pull requests".

## README
Replace README.md with exactly the content between the markers.

--- README START ---
# Task Manager

A small task manager built for a technical case with Next.js 15 (App Router), tRPC 11, TanStack Query 5, Zod 4 and Tailwind CSS. Tasks are kept in memory. There is no database.

## Running locally

Requires Node.js 18.18 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Other scripts: `npm run build`, `npm start` and `npm run lint`.

The app starts with 25 fictional tasks, so the infinite scroll is visible right away. To start with an empty list:

```bash
SEED_TASKS=false npm run dev
```

On Windows PowerShell: `$env:SEED_TASKS="false"; npm run dev`.

Data lives in memory, so restarting the server resets the list.

## What it does

- Lists tasks newest first, rendered on the server, loading more as you scroll
- Creates and edits tasks with one form, validated on the client and on the server
- Deletes tasks from the list, with success and error messages
- Shows a not found page for tasks or routes that do not exist

## Project structure

- `src/server/routers/task.ts`: the tRPC router (`list`, `getById`, `create`, `update`, `delete`) and the in-memory store
- `src/lib/task-schema.ts`: the Zod schema shared by the form and the API
- `src/app/page.tsx`: prefetches the first page on the server and hands it to the client list
- `src/components/`: the task list, the form and the feedback message
- `docs/spec/`: the spec for each step, in the order the project was built

The case names the fields in Portuguese. The code uses English:

| Case | Code |
| --- | --- |
| id | id |
| titulo | title |
| descricao | description |
| dataCriacao | createdAt (timestamp in ms) |

## Key decisions

**1. SSR with the App Router.** The list page is a Server Component that calls the tRPC router directly, without HTTP, so the HTML already contains the tasks. It uses `force-dynamic`: without it, Next.js would render the page once at build time, and tasks kept in memory would never show up.

**2. In-memory store on `globalThis`.** Next.js reloads modules on every save in development, which would wipe a module-level variable. Tasks live in a `Map` keyed by id, so update and delete are direct lookups. In production this would be a database, such as PostgreSQL, behind a repository layer.

**3. Incrementing ids.** They work like a database autoincrement, keep URLs readable and make the cursor simple. With real users I would not expose sequential ids in URLs, since anyone can enumerate them. I would keep an internal id and expose a UUID.

**4. Cursor pagination instead of offset.** The cursor is the id of the last task received, and the next page is the tasks with a lower id. With offset, deleting a task while scrolling would shift every position and skip one task. The server fetches one extra item to know if another page exists.

**5. One validation schema for client and server.** The title is trimmed and required. The form validates before sending, and the server validates again, because the API can be called without the form. There is no maximum length because the case does not ask for one, and long text wraps in CSS. In production I would agree on a limit with the product team and enforce it in the schema.

**6. Readable errors.** Errors use tRPC codes such as `NOT_FOUND` and `BAD_REQUEST`. The error formatter adds `fieldErrors`, so the form shows each message under its field. It also replaces the default validation message, which is raw JSON, with "Invalid input".

**7. Same query key on server and client.** The list query options are defined once, in `src/trpc/task-list-options.ts`. If the server and the browser built different keys, the browser would ignore the server data and fetch it again.

**8. Fixed timezone for dates.** The server and the browser can be in different timezones, which would render different text and break hydration. Dates are formatted in the `America/Sao_Paulo` timezone, with the offset shown (GMT-3). With user accounts, the timezone would come from each user's profile.

**9. Double submit protection.** Buttons are disabled while a request runs, and the form also blocks a second submit with a ref, since `disabled` only takes effect on the next render. For critical operations, such as payments, I would add idempotency keys on the server.

**10. No automated tests.** The case asks for a simple solution, so I checked every requirement by hand, including the error cases. In a real project I would add router tests with Vitest through `createCaller`, and a CI pipeline running lint, type checks and tests on every pull request.

Left out on purpose, since the case does not ask for them: a database, authentication, an `updatedAt` field, a title length limit, optimistic updates and a delete confirmation.

## How AI was used

I used spec-driven development. I listed the requirements and made each decision after comparing options and trade-offs with an AI assistant (Claude). Each step was then written as a spec in `docs/spec/` and implemented with Claude Code, following the rules in `CLAUDE.md`. I reviewed every step in its pull request before merging, and asked for changes when needed (see PR #2).
--- README END ---

## Check before opening the PR
1. The browser console shows no errors on any page, including no `/favicon.ico` request.
2. With a screen reader or the accessibility tree, the Edit and Delete buttons of each row include the task title.
3. Follow the README from a fresh clone: `npm install` and `npm run dev` work, and `SEED_TASKS=false` starts with an empty list.
4. `npm run lint` and `npm run build` pass with no errors or warnings.
5. The README has no characters outside plain ASCII.
