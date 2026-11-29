import { initTRPC } from "@trpc/server";
import { z, ZodError } from "zod";

const t = initTRPC.create({
  errorFormatter({ shape, error }) {
    // Zod 4 schemas still expose parse(), so tRPC runs them directly and
    // wraps the thrown ZodError as the cause of a BAD_REQUEST.
    const fieldErrors =
      error.code === "BAD_REQUEST" && error.cause instanceof ZodError
        ? (z.flattenError(error.cause).fieldErrors as Record<string, string[]>)
        : null;

    return {
      ...shape,
      // The default message is the raw Zod issues as JSON, which is not fit
      // to show a user. The details are in fieldErrors.
      message: fieldErrors ? "Invalid input" : shape.message,
      data: { ...shape.data, fieldErrors },
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const createCallerFactory = t.createCallerFactory;
