# Project rules

Task manager built for a technical case. Each step is described in `docs/spec/`. Implement only the step you are asked for, then stop and report.

## Stack (fixed)
- Next.js 15 with App Router, TypeScript in strict mode
- tRPC 11 with `@trpc/tanstack-react-query`, TanStack Query 5, Zod
- Tailwind CSS, npm
- Do not add any dependency that the current spec does not list. If you think one is needed, stop and ask.
- No automated tests in this project. This was a deliberate decision.

## Data rules
- Tasks live in memory, in a `Map` stored on `globalThis` so they survive hot reload. The id counter lives on `globalThis` too.
- Ids come from an incrementing counter. `createdAt` is a timestamp in milliseconds (`Date.now()`).
- The list is ordered newest first.
- The title is trimmed and required. There is no maximum length.
- Updating a task replaces title and description. `id` and `createdAt` never change.
- Errors use `TRPCError` codes such as `NOT_FOUND` and `BAD_REQUEST`.

## Writing rules (code, comments and docs)
- Everything in English.
- Comments explain why, not what. Keep them short and plain, like a developer wrote them by hand. Most lines need no comment.
- Never use em dashes, en dashes, arrows, emoji, curly quotes or any decorative unicode. Plain ASCII punctuation only.
- No banner comments, no ASCII art, no comment on every line.

## UI rules
- Serious and clean. It should look like a real internal tool.
- No gradients, no emoji, no glow or blur effects, no heavy shadows.
- Neutral gray palette with a single accent color. System font stack. Consistent spacing.

## Git workflow
- One branch per step, named after its spec file: `feat/01-setup`, `feat/02-trpc-backend`, and so on.
- Small commits using Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.
- Commit messages and PR descriptions must not mention any AI tool. No Co-Authored-By trailer, no "Generated with" line.
- Before each commit, run `npm run lint` and `npm run build` and fix every error and warning.
- When the step is done, push the branch and open a PR to main with `gh pr create`. The PR description has three parts: what changed, a link to the spec file, how to check it.
- Never merge, never push to main, never force push. I review and merge every PR.
- Report the files you changed, the commands you ran and the PR link.
