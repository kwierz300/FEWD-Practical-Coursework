// Shared option lists, so labels are defined in one place only.

// How long the "Undo" button is shown after deleting a task.
export const UNDO_DELAY_MS = 5000;

export const STATUS_OPTIONS = [
  { value: "not-started", label: "Not started", tone: "secondary" },
  { value: "underway", label: "Underway", tone: "primary" },
  { value: "completed", label: "Completed", tone: "success" },
];

export const PRIORITY_OPTIONS = [
  { value: "high", label: "High", tone: "danger" },
  { value: "medium", label: "Medium", tone: "warning" },
  { value: "low", label: "Low", tone: "secondary" },
];

export const DEADLINE_OPTIONS = [
  { value: "", label: "Any deadline" },
  { value: "overdue", label: "Overdue" },
  { value: "today", label: "Due today" },
  { value: "week", label: "Next 7 days" },
  { value: "month", label: "Next 30 days" },
  { value: "later", label: "Later than 30 days" },
];

export const SORT_OPTIONS = [
  { value: "deadline", label: "Deadline (soonest first)" },
  { value: "priority", label: "Priority (highest first)" },
  { value: "title", label: "Title (A–Z)" },
  { value: "created", label: "Newest first" },
];

export const findOption = (options, value) =>
  options.find((option) => option.value === value) ?? { label: value, tone: "secondary" };
