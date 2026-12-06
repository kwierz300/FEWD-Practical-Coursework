// "Where you are" vs "where you should be" for each task, and the
// positions used to draw the timeline (Gantt) view.
import { daysUntil, parseISODate, toISODate, todayISO } from "./dates.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const dayDiff = (from, to) => Math.round((parseISODate(to) - parseISODate(from)) / DAY_MS);
const clamp = (value) => Math.min(Math.max(value, 0), 1);

// Start of the bar: the start date, or the day the task was created.
export const taskStart = (task) => {
  const created = task.createdAt ? toISODate(new Date(task.createdAt)) : task.deadline;
  const start = task.startDate || created || task.deadline;
  return start > task.deadline ? task.deadline : start;
};

// Real progress (0–1): hours spent / planned hours.
// Without planned hours we use the status (underway = halfway).
export const actualProgress = (task) => {
  if (task.status === "completed") return 1;
  const planned = Number(task.estimatedHours) || 0;
  if (planned > 0) return clamp((Number(task.actualHours) || 0) / planned);
  return task.status === "underway" ? 0.5 : 0;
};

// Expected progress (0–1): how much of the time between start and deadline has passed.
export const expectedProgress = (task, today = todayISO()) => {
  const start = taskStart(task);
  const totalDays = dayDiff(start, task.deadline) + 1;
  const passedDays = dayDiff(start, today) + 1;
  return clamp(passedDays / totalDays);
};

// Allowed difference before a task counts as "behind" (10 %).
const TOLERANCE = 0.1;

// done | upcoming | on-track | behind
export const scheduleStatus = (task, today = todayISO()) => {
  if (task.status === "completed") return "done";
  if (!task.deadline) return "on-track";
  if (daysUntil(task.deadline, today) < 0) return "behind"; // overdue
  if (taskStart(task) > today) return "upcoming";
  return actualProgress(task) + TOLERANCE < expectedProgress(task, today) ? "behind" : "on-track";
};

export const SCHEDULE_LABELS = {
  done: "Completed",
  upcoming: "Not started yet",
  "on-track": "On track",
  behind: "Behind schedule",
};

export const getScheduleSummary = (tasks, today = todayISO()) =>
  tasks.reduce(
    (counts, task) => {
      counts[scheduleStatus(task, today)] += 1;
      return counts;
    },
    { done: 0, upcoming: 0, "on-track": 0, behind: 0 }
  );

// ----- Timeline helpers -----

// A window of `weeks` weeks that starts on a Monday.
export const timelineWindow = (startMonday, weeks = 8) => {
  const end = parseISODate(startMonday);
  end.setDate(end.getDate() + weeks * 7 - 1);
  return { from: startMonday, to: toISODate(end), days: weeks * 7 };
};

export const mondayOf = (iso) => {
  const date = parseISODate(iso);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return toISODate(date);
};

export const shiftDays = (iso, days) => {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
};

// Left position and width of a task bar, in % of the window.
// Returns null when the task is completely outside the window.
export const barPosition = (task, window) => {
  const start = taskStart(task);
  if (task.deadline < window.from || start > window.to) return null;

  const visibleStart = start < window.from ? window.from : start;
  const visibleEnd = task.deadline > window.to ? window.to : task.deadline;
  return {
    left: (dayDiff(window.from, visibleStart) / window.days) * 100,
    width: ((dayDiff(visibleStart, visibleEnd) + 1) / window.days) * 100,
    // the whole bar, also the part outside the window (for the progress fill)
    fullLeft: (dayDiff(window.from, start) / window.days) * 100,
    fullWidth: ((dayDiff(start, task.deadline) + 1) / window.days) * 100,
    startsBefore: start < window.from,
    endsAfter: task.deadline > window.to,
  };
};

// Width of the filled ("where you are") part, in % of the visible bar.
export const fillPercent = (position, progress) => {
  if (!position.width) return 0;
  const fillEnd = position.fullLeft + progress * position.fullWidth;
  return Math.min(Math.max((fillEnd - position.left) / position.width, 0), 1) * 100;
};

// Position of a single day (e.g. today) in % of the window, or null if outside.
export const dayPosition = (iso, window) =>
  iso < window.from || iso > window.to ? null : ((dayDiff(window.from, iso) + 0.5) / window.days) * 100;
