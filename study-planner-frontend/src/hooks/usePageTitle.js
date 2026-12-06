import { useEffect } from "react";

// Sets the browser tab title, e.g. "Tasks · Study Planner".
// Helps users with many tabs, browser history, bookmarks and screen readers.
export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · Study Planner` : "Study Planner";
  }, [title]);
};
