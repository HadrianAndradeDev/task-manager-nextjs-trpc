"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Task } from "@/lib/task-schema";
import { formatDate } from "@/lib/format-date";
import { useTRPC } from "@/trpc/client";
import { taskListOptions } from "@/trpc/task-list-options";
import { FeedbackMessage, type Feedback } from "./feedback-message";

export function TaskList() {
  const trpc = useTRPC();
  const list = useInfiniteQuery(taskListOptions(trpc));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  // A new id per message restarts the hide timer even when the text repeats.
  const nextFeedbackId = useRef(0);

  const showFeedback = useCallback((kind: Feedback["kind"], text: string) => {
    nextFeedbackId.current += 1;
    setFeedback({ id: nextFeedbackId.current, kind, text });
  }, []);
  const hideFeedback = useCallback(() => setFeedback(null), []);

  const router = useRouter();
  const saved = useSearchParams().get("saved");
  useEffect(() => {
    if (saved === null) return;
    if (saved === "created") showFeedback("success", "Task created");
    if (saved === "updated") showFeedback("success", "Task updated");
    // Drop the param so a refresh does not show the message again.
    router.replace("/", { scroll: false });
  }, [saved, router, showFeedback]);

  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } =
    list;
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sentinel = sentinelRef.current;
    // After a failed page load, wait for "Try again" instead of retrying in a loop.
    if (!sentinel || !hasNextPage || isFetchingNextPage || isFetchNextPageError) {
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        void fetchNextPage();
      }
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  const tasks = list.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <section>
      <FeedbackMessage feedback={feedback} onHide={hideFeedback} />

      {list.isPending ? (
        <p className="text-sm text-gray-500">Loading tasks...</p>
      ) : !list.data ? (
        // A failed next page also sets the query to error, but keeps the
        // pages already loaded, so this only covers having no data at all.
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Could not load tasks: {list.error?.message}
        </p>
      ) : tasks.length === 0 ? (
        <p className="rounded border border-gray-200 px-4 py-6 text-center text-sm text-gray-500">
          No tasks yet.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-gray-200 rounded border border-gray-200 bg-white">
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} onFeedback={showFeedback} />
            ))}
          </ul>
          <div ref={sentinelRef} aria-hidden="true" className="h-px" />

          {isFetchingNextPage && (
            <p className="mt-4 text-center text-sm text-gray-500">
              Loading more...
            </p>
          )}
          {isFetchNextPageError && !isFetchingNextPage && (
            <div
              role="alert"
              className="mt-4 flex items-center justify-between gap-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              <span className="wrap-anywhere">
                Could not load more tasks: {list.error?.message}
              </span>
              <button
                type="button"
                onClick={() => void fetchNextPage()}
                className={`${rowActionClass} shrink-0`}
              >
                Try again
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

const rowActionClass =
  "rounded border border-gray-300 bg-white px-3 py-1 text-sm text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

function TaskRow({
  task,
  onFeedback,
}: {
  task: Task;
  onFeedback: (kind: Feedback["kind"], text: string) => void;
}) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  // Each row owns its mutation, so only this row's button shows as pending.
  const deleteTask = useMutation(
    trpc.task.delete.mutationOptions({
      // Returning the promise keeps the mutation pending until the list is
      // refetched, so the button does not flip back before the row is gone.
      // It also refreshes after an error, e.g. a task deleted in another tab.
      onSettled: async (_data, error) => {
        await queryClient.invalidateQueries({
          queryKey: trpc.task.list.pathKey(),
        });
        if (error) {
          onFeedback("error", error.message);
        } else {
          onFeedback("success", "Task deleted");
        }
      },
    }),
  );

  return (
    <li className="flex items-start gap-4 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-gray-900 wrap-anywhere">{task.title}</p>
        {task.description && (
          <p className="mt-1 text-sm whitespace-pre-line text-gray-600 wrap-anywhere">
            {task.description}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          <time dateTime={new Date(task.createdAt).toISOString()}>
            {formatDate(task.createdAt)}
          </time>
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        {/* The visible labels repeat on every row, so the accessible names
            add the title. They start with the visible word, so voice control
            users can still say what they see. */}
        <Link
          href={`/tasks/${task.id}/edit`}
          aria-label={`Edit task: ${task.title}`}
          className={rowActionClass}
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={() => deleteTask.mutate({ id: task.id })}
          disabled={deleteTask.isPending}
          aria-label={`${deleteTask.isPending ? "Deleting" : "Delete"} task: ${task.title}`}
          className={`${rowActionClass} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {deleteTask.isPending ? "Deleting..." : "Delete"}
        </button>
      </div>
    </li>
  );
}
