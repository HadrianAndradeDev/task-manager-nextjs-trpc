"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TRPCClientError } from "@trpc/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { taskInputSchema, type Task } from "@/lib/task-schema";
import type { AppRouter } from "@/server/routers/_app";
import { useTRPC } from "@/trpc/client";

type FieldErrors = Record<string, string[] | undefined>;

function isTRPCClientError(
  cause: unknown,
): cause is TRPCClientError<AppRouter> {
  return cause instanceof TRPCClientError;
}

export function TaskForm({ task }: { task?: Task }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();
  const createTask = useMutation(trpc.task.create.mutationOptions());
  const updateTask = useMutation(trpc.task.update.mutationOptions());

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  // State updates are async, so a fast double click can submit twice before
  // the button re-renders as disabled. The ref blocks that synchronously.
  const savingRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingRef.current) return;

    const parsed = taskInputSchema.safeParse({ title, description });
    if (!parsed.success) {
      setFieldErrors(z.flattenError(parsed.error).fieldErrors);
      setFormError(null);
      return;
    }

    savingRef.current = true;
    setIsSaving(true);
    setFieldErrors({});
    setFormError(null);

    try {
      if (task) {
        await updateTask.mutateAsync({ id: task.id, ...parsed.data });
      } else {
        await createTask.mutateAsync(parsed.data);
      }
      await queryClient.invalidateQueries({
        queryKey: trpc.task.list.pathKey(),
      });
      // Stay in the saving state while the list page loads.
      router.push(`/?saved=${task ? "updated" : "created"}`);
    } catch (error) {
      if (isTRPCClientError(error) && error.data?.fieldErrors) {
        setFieldErrors(error.data.fieldErrors);
      } else {
        setFormError(
          error instanceof Error ? error.message : "Could not save the task",
        );
      }
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <p
          role="alert"
          className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 wrap-anywhere"
        >
          {formError}
        </p>
      )}

      <Field
        id="title"
        label="Title"
        errors={fieldErrors.title}
        control={
          <input
            id="title"
            name="title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={fieldErrors.title ? true : undefined}
            aria-describedby={fieldErrors.title ? "title-error" : undefined}
            className={inputClass}
          />
        }
      />

      <Field
        id="description"
        label="Description"
        optional
        errors={fieldErrors.description}
        control={
          <textarea
            id="description"
            name="description"
            rows={5}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={fieldErrors.description ? true : undefined}
            aria-describedby={
              fieldErrors.description ? "description-error" : undefined
            }
            className={inputClass}
          />
        }
      />

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
        <Link
          href="/"
          className="rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

const inputClass =
  "block w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 aria-invalid:border-red-500";

function Field({
  id,
  label,
  optional,
  errors,
  control,
}: {
  id: string;
  label: string;
  optional?: boolean;
  errors?: string[];
  control: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-900">
        {label}
        {optional && <span className="ml-1 font-normal text-gray-500">(optional)</span>}
      </label>
      {control}
      {errors && errors.length > 0 && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {errors.join(" ")}
        </p>
      )}
    </div>
  );
}
