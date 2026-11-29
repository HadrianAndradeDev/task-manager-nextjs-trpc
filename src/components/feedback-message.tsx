"use client";

import { useEffect } from "react";

export type Feedback = {
  id: number;
  kind: "success" | "error";
  text: string;
};

const HIDE_AFTER_MS = 4000;

export function FeedbackMessage({
  feedback,
  onHide,
}: {
  feedback: Feedback | null;
  onHide: () => void;
}) {
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(onHide, HIDE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [feedback, onHide]);

  // The live region stays mounted so screen readers notice when text appears.
  return (
    <div aria-live="polite">
      {feedback && (
        <p
          className={
            feedback.kind === "error"
              ? "mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 wrap-anywhere"
              : "mb-4 rounded border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700"
          }
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
