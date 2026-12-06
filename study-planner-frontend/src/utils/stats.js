// Numbers for the dashboard, calculated from the task list.
import { daysUntil, parseISODate, todayISO, toISODate } from "./dates.js";

const isOpen = (task) => task.status !== "completed";

// Adds up one hours field and rounds to 2 decimal places.
// Without rounding, 0.1 + 0.2 in JavaScript gives 0.30000000000000004,
// so totals could show as e.g. 6.1999999999999 h.
export const sumHours = (list, field = "estimatedHours") =>
  Math.round(list.reduce((total, task) => total + (Number(task[field]) || 0), 0) * 100) / 100;

export const getTaskStats = (tasks) => {
  const total = tasks.length;
  const byStatus = { "not-started": 0, underway: 0, completed: 0 };
  tasks.forEach((task) => {
    if (task.status in byStatus) byStatus[task.status] += 1;
  });

  const open = tasks.filter(isOpen);
  const overdue = open.filter((task) => task.deadline && daysUntil(task.deadline) < 0);
  const dueThisWeek = open.filter((task) => {
    if (!task.deadline) return false;
    const days = daysUntil(task.deadline);
    return days >= 0 && days <= 7;
  });


  return {
    total,
    byStatus,
    completed: byStatus.completed,
    completionRate: total ? Math.round((byStatus.completed / total) * 100) : 0,
    overdueCount: overdue.length,
    dueThisWeekCount: dueThisWeek.length,
    hoursThisWeek: sumHours(dueThisWeek),
    hoursOverdue: sumHours(overdue),
  };
};

// Open tasks, most urgent first (overdue tasks come first because their deadline is earliest).
export const getUpcomingTasks = (tasks, limit = 5) =>
  tasks
    .filter((task) => isOpen(task) && task.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, limit);

// [{ module, total, completed, percent }]
export const getModuleProgress = (tasks) => {
  const map = new Map();
  tasks.forEach((task) => {
    const entry = map.get(task.module) ?? { module: task.module, total: 0, completed: 0 };
    entry.total += 1;
    if (task.status === "completed") entry.completed += 1;
    map.set(task.module, entry);
  });
  return [...map.values()]
    .map((entry) => ({ ...entry, percent: Math.round((entry.completed / entry.total) * 100) }))
    .sort((a, b) => a.module.localeCompare(b.module));
};

// A week with more planned hours than this is shown as "heavy" on the chart.
export const HEAVY_WEEK_HOURS = 10;

// Planned hours of unfinished tasks for each of the next `count` weeks,
// grouped by the week of the deadline (weeks start on Monday).
export const getWeeklyWorkload = (tasks, count = 6, today = todayISO()) => {
  const monday = parseISODate(today);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return Array.from({ length: count }, (_, i) => {
    const start = new Date(monday);
    start.setDate(monday.getDate() + i * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const from = toISODate(start);
    const to = toISODate(end);

    const weekTasks = tasks.filter(
      (task) => isOpen(task) && task.deadline && task.deadline >= from && task.deadline <= to
    );

    return {
      from,
      to,
      label: i === 0 ? "This week" : start.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      count: weekTasks.length,
      hours: sumHours(weekTasks),
    };
  });
};

// Planned vs actual hours.
// "accuracy" compares completed tasks only: 120% = took 20% longer than planned.
export const getTimeStats = (tasks) => {
  const done = tasks.filter((task) => task.status === "completed" && Number(task.estimatedHours) > 0);
  const donePlanned = sumHours(done, "estimatedHours");
  const doneActual = sumHours(done, "actualHours");

  return {
    planned: sumHours(tasks, "estimatedHours"),
    actual: sumHours(tasks, "actualHours"),
    donePlanned,
    doneActual,
    accuracy: donePlanned ? Math.round((doneActual / donePlanned) * 100) : null,
  };
};
