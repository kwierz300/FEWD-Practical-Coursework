// Builds the days shown in a month view. Weeks start on Monday (UK style).
import { toISODate, urgencyLevel } from "./dates.js";

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// month: 0 = January ... 11 = December
export const buildMonthGrid = (year, month) => {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // days before the 1st to fill from the previous month
  const start = new Date(year, month, 1 - offset);

  const weeks = [];
  const cursor = new Date(start);
  do {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push({
        iso: toISODate(cursor),
        day: cursor.getDate(),
        inMonth: cursor.getMonth() === month,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  } while (cursor.getMonth() === month);

  return weeks;
};

export const monthLabel = (year, month) =>
  new Date(year, month, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export const shiftMonth = ({ year, month }, step) => {
  const date = new Date(year, month + step, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
};

// { "2026-12-07": [task, task], ... }
export const groupByDeadline = (tasks) =>
  tasks.reduce((groups, task) => {
    if (task.deadline) (groups[task.deadline] ??= []).push(task);
    return groups;
  }, {});

// Colour of a calendar day = the most urgent task due that day.
// overdue > today > soon (1–3 days) > open (later) > done (all completed).
const DAY_LEVEL_ORDER = ["overdue", "today", "soon", "open", "done"];

export const dayLevel = (tasks = []) => {
  if (!tasks.length) return null;
  const levels = tasks.map((task) => {
    const level = urgencyLevel(task);
    return level === "normal" ? "open" : level;
  });
  return DAY_LEVEL_ORDER.find((level) => levels.includes(level)) ?? null;
};

export const DAY_LEVEL_LABELS = {
  overdue: "Overdue",
  today: "Due today",
  soon: "Due in 1–3 days",
  open: "Planned",
  done: "All done",
};
