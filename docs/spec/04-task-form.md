# Step 4: Create and edit form

Goal: create and edit tasks with one form, with validation and feedback.

## Pages
- `/tasks/new`: renders the form empty.
- `/tasks/[id]/edit`: Server Component with `force-dynamic`. Turn the id into a number. If it is not a positive integer, or the task does not exist (`NOT_FOUND` from `getById`), call `notFound()`. Otherwise fetch the task on the server and pass it to the form as initial values.
- `src/app/not-found.tsx`: one simple page for the whole app, "Not found" with a short line and a link back to the task list. Same look as the rest of the app.

## Links
- List page: a "New task" link next to the heading.
- Each task row: an "Edit" link next to the Delete button.

## Form component (one component for create and edit)
- Title input and description textarea, each with a visible label.
- State with `useState`. No form library.
- On submit, validate with `taskInputSchema` first. If it fails, show the messages under each field and do not call the server.
- While saving, the submit button is disabled and reads "Saving...". This also prevents double submit.
- Server errors: if `error.data.fieldErrors` exists, show them under the fields. Otherwise show `error.message` above the form.
- A "Cancel" link back to the list.
- On success: invalidate the task list query and go to `/?saved=created` or `/?saved=updated`.

## Success message on the list
- The list reads the `saved` param once and shows "Task created" or "Task updated" with the existing feedback message.
- Then it removes the param from the URL with `router.replace`, so a refresh does not show the message again.

## Check before opening the PR
1. Create a task: it goes back to the list, "Task created" shows, and the task is first in the list.
2. Submit with an empty title and with only spaces: the error shows under the title and no request reaches the server (check the network tab).
3. Edit a task: the form starts filled in. Save: "Task updated" shows and the list has the new values.
4. Refresh the edit page: it still loads the task.
5. Open `/tasks/999/edit` and `/tasks/abc/edit`: both show the not found page with HTTP status 404.
6. Double click Save on the create form: only one task is created.
7. Refresh the list after a success message: the message does not show again.

## Out of scope
Loading more pages and seed data (Step 5). Any feature not listed above.
