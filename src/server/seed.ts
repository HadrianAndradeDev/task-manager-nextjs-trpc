import type { Task } from "@/lib/task-schema";

const HOUR_MS = 60 * 60 * 1000;

// Oldest first, so the index maps to the id.
const seedTasks: Omit<Task, "id" | "createdAt">[] = [
  { title: "Set up the staging environment", description: "Mirror the production config, but with the test payment keys." },
  { title: "Write onboarding guide for new developers" },
  { title: "Review the Q3 roadmap draft", description: "Leave comments on scope and timeline before Thursday." },
  { title: "Fix date filter on the reports page" },
  { title: "Update the API rate limit settings", description: "Raise the limit for internal services only." },
  { title: "Clean up unused feature flags" },
  { title: "Prepare slides for the sprint demo" },
  { title: "Migrate background jobs to the new queue", description: "Start with the email jobs, then move the exports." },
  { title: "Add pagination to the audit log" },
  { title: "Investigate slow search queries", description: "Some searches take over 3 seconds on large accounts." },
  { title: "Renew the TLS certificate for the admin panel" },
  { title: "Document the release checklist" },
  { title: "Reply to support tickets about CSV export", description: "Three customers report missing columns in the export." },
  { title: "Remove the legacy login page" },
  { title: "Plan the database backup drill" },
  { title: "Add input validation to the settings form", description: "Email and phone fields accept invalid values today." },
  { title: "Review open pull requests" },
  { title: "Update third-party dependencies", description: "Check the changelogs for breaking changes first." },
  { title: "Write a test plan for the billing module" },
  { title: "Fix broken links in the help center" },
  { title: "Set up alerts for failed payments", description: "Alert the on-call channel when more than 5 fail in an hour." },
  { title: "Draft the incident report for last week's outage" },
  { title: "Archive old projects in the issue tracker" },
  { title: "Schedule the accessibility review", description: "Focus on keyboard navigation and form labels." },
  { title: "Prepare notes for the team retro" },
];

export function createSeedTasks(now: number): Task[] {
  const newestId = seedTasks.length;
  return seedTasks.map((task, index) => {
    const id = index + 1;
    return { id, ...task, createdAt: now - (newestId - id) * HOUR_MS };
  });
}
