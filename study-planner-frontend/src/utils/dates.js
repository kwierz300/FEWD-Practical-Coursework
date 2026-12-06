// Date helpers. Task dates are stored as "YYYY-MM-DD" strings,
// so they are compared as plain calendar days (no time zones).

export const toISODate = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export const todayISO = () => toISODate(new Date());

// "2026-12-05" -> Date at local midnight
export const parseISODate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

// Same rules as the server: correct format and a real calendar day.
export const isValidISODate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 2000 || year > 2100) return false;
  const date = parseISODate(value);
  return (
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  );
};

const DAY_MS = 24 * 60 * 60 * 1000;

// Whole days from today to the date (negative = in the past).
export const daysUntil = (value, today = todayISO()) =>
  Math.round((parseISODate(value) - parseISODate(today)) / DAY_MS);

export const formatDate = (value, options = {}) =>
  value
    ? parseISODate(value).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        ...options,
      })
    : "";

// Short human description of a deadline, e.g. "Due in 3 days".
export const deadlineInfo = (task) => {
  if (!task.deadline) return { text: "No deadline", tone: "secondary" };
  if (task.status === "completed") return { text: "Completed", tone: "success" };

  const days = daysUntil(task.deadline);
  if (days < 0) {
    const n = Math.abs(days);
    return { text: `Overdue by ${n} day${n === 1 ? "" : "s"}`, tone: "danger" };
  }
  if (days === 0) return { text: "Due today", tone: "warning" };
  if (days === 1) return { text: "Due tomorrow", tone: "warning" };
  if (days <= 7) return { text: `Due in ${days} days`, tone: "primary" };
  return { text: `Due in ${days} days`, tone: "secondary" };
};

// How urgent an open task is, used for the card background colour:
// normal -> soon (1–3 days) -> today -> overdue. Completed tasks are "done".
export const urgencyLevel = (task) => {
  if (task.status === "completed") return "done";
  if (!task.deadline) return "normal";
  const days = daysUntil(task.deadline);
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= 3) return "soon";
  return "normal";
};

// An open task with no change for this many days counts as "forgotten".
export const STALE_DAYS = 7;

// Whole days since the task was last changed (status, edit or timer).
export const daysSinceUpdate = (task, now = new Date()) => {
  if (!task.updatedAt) return 0;
  const updated = new Date(task.updatedAt);
  if (Number.isNaN(updated.getTime())) return 0;
  return Math.floor((now - updated) / DAY_MS);
};

export const isStale = (task, now = new Date()) =>
  task.status !== "completed" && daysSinceUpdate(task, now) >= STALE_DAYS;

// Formats hours without long decimals, e.g. 2.3333 -> 2.33
export const formatHours = (hours) => Number((Number(hours) || 0).toFixed(2));

// Milliseconds -> "12:34" or "1:05:09" (used by the study timer).
export const formatDuration = (ms) => {
  const totalSeconds = Math.max(Math.floor(ms / 1000), 0);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return hours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
};
