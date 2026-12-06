// Pure functions for searching, filtering and sorting tasks.
// They do not change the original array, so they are easy to test and reuse.
import { daysUntil } from "./dates.js";

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

export const EMPTY_FILTERS = {
  search: "",
  module: "",
  status: "",
  priority: "",
  deadline: "",
  tag: "",
  hideCompleted: "", // "1" = hide completed tasks
};

export const matchesDeadline = (task, filter) => {
  if (!filter) return true;
  if (!task.deadline) return false;
  const days = daysUntil(task.deadline);

  switch (filter) {
    case "overdue":
      return days < 0 && task.status !== "completed";
    case "today":
      return days === 0;
    case "week":
      return days >= 0 && days <= 7;
    case "month":
      return days >= 0 && days <= 30;
    case "later":
      return days > 30;
    default:
      return true;
  }
};

// Every word typed must appear somewhere in the task.
export const matchesSearch = (task, search) => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;

  const text = [task.title, task.description, task.module, task.notes, ...(task.tags ?? [])]
    .join(" ")
    .toLowerCase();
  return words.every((word) => text.includes(word));
};

export const filterTasks = (tasks, filters) =>
  tasks.filter(
    (task) =>
      matchesSearch(task, filters.search ?? "") &&
      (!filters.module || task.module === filters.module) &&
      (!filters.status || task.status === filters.status) &&
      (!filters.priority || task.priority === filters.priority) &&
      (!filters.tag || (task.tags ?? []).includes(filters.tag)) &&
      (!filters.hideCompleted || task.status !== "completed") &&
      matchesDeadline(task, filters.deadline)
  );

const byDeadline = (a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999");

export const sortTasks = (tasks, sortBy = "deadline") => {
  const sorted = [...tasks];
  switch (sortBy) {
    case "priority":
      return sorted.sort(
        (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || byDeadline(a, b)
      );
    case "title":
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case "created":
      return sorted.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    default:
      return sorted.sort(byDeadline);
  }
};

export const getModules = (tasks) =>
  [...new Set(tasks.map((task) => task.module).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );

export const getTags = (tasks) =>
  [...new Set(tasks.flatMap((task) => task.tags ?? []))].sort((a, b) => a.localeCompare(b));

export const countActiveFilters = (filters) =>
  Object.values(filters).filter((value) => value !== "" && value != null).length;
