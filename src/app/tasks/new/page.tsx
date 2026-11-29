import { TaskForm } from "@/components/task-form";

export default function NewTaskPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">New task</h1>
      <TaskForm />
    </main>
  );
}
