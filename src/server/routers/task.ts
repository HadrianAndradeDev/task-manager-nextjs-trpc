import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { taskInputSchema, type Task } from "@/lib/task-schema";
import { createSeedTasks } from "../seed";
import { publicProcedure, router } from "../trpc";

const PAGE_SIZE = 10;

type TaskStore = { tasks: Map<number, Task>; nextId: number };

// Next.js re-evaluates modules on hot reload in dev, which would wipe a
// module-level Map. globalThis survives the reload.
const globalForTasks = globalThis as typeof globalThis & {
  taskStore?: TaskStore;
};
const taskStore = (globalForTasks.taskStore ??= createStore());

function createStore(): TaskStore {
  // Seeded by default because the list shows 10 tasks per page, so infinite
  // scroll is not visible until someone creates more than 10 tasks.
  const seed =
    process.env.SEED_TASKS === "false" ? [] : createSeedTasks(Date.now());
  return {
    tasks: new Map(seed.map((task) => [task.id, task])),
    nextId: seed.length + 1,
  };
}

const idSchema = z.number().int().positive();

function findTask(id: number): Task {
  const task = taskStore.tasks.get(id);
  if (!task) {
    throw new TRPCError({ code: "NOT_FOUND", message: `Task ${id} not found` });
  }
  return task;
}

export const taskRouter = router({
  list: publicProcedure
    .input(z.object({ cursor: idSchema.nullish() }))
    .query(({ input }) => {
      const { cursor } = input;
      // One extra item tells us whether another page exists.
      const page = [...taskStore.tasks.values()]
        .filter((task) => cursor == null || task.id < cursor)
        .sort((a, b) => b.id - a.id)
        .slice(0, PAGE_SIZE + 1);

      const hasMore = page.length > PAGE_SIZE;
      const items = hasMore ? page.slice(0, PAGE_SIZE) : page;

      return {
        items,
        nextCursor: hasMore ? items[items.length - 1].id : null,
      };
    }),

  getById: publicProcedure
    .input(z.object({ id: idSchema }))
    .query(({ input }) => findTask(input.id)),

  create: publicProcedure.input(taskInputSchema).mutation(({ input }) => {
    const task: Task = {
      id: taskStore.nextId++,
      title: input.title,
      description: input.description,
      createdAt: Date.now(),
    };
    taskStore.tasks.set(task.id, task);
    return task;
  }),

  update: publicProcedure
    .input(taskInputSchema.extend({ id: idSchema }))
    .mutation(({ input }) => {
      const existing = findTask(input.id);
      const task: Task = {
        ...existing,
        title: input.title,
        description: input.description,
      };
      taskStore.tasks.set(task.id, task);
      return task;
    }),

  delete: publicProcedure
    .input(z.object({ id: idSchema }))
    .mutation(({ input }) => {
      findTask(input.id);
      taskStore.tasks.delete(input.id);
      return { id: input.id };
    }),
});
