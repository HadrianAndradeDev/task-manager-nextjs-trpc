import { z } from "zod";

export const taskInputSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, { error: "Title is required" }),
  description: z
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
});

export type TaskInput = z.input<typeof taskInputSchema>;

export type Task = {
  id: number;
  title: string;
  description?: string;
  createdAt: number;
};
