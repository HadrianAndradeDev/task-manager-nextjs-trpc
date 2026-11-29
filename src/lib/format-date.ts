// The timezone is fixed so the server and the browser format the same text.
// Using the local zone would cause a hydration mismatch.
// Intl rejects dateStyle/timeStyle together with timeZoneName, so the medium
// date and short time are spelled out as fields.
const formatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
  timeZoneName: "short",
});

export function formatDate(timestamp: number): string {
  return formatter.format(timestamp);
}
