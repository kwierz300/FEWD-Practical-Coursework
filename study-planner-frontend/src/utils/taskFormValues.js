// Conversions between saved tasks (API format) and form values (strings).
import { formatHours } from "./dates.js";

export const EMPTY_TASK = {
  title: "",
  module: "",
  description: "",
  startDate: "",
  deadline: "",
  priority: "medium",
  status: "not-started",
  estimatedHours: "",
  actualHours: "",
  tags: "",
  notes: "",
};

// Converts a saved task into form values (all strings).
export const taskToForm = (task) => ({
  title: task.title ?? "",
  module: task.module ?? "",
  description: task.description ?? "",
  startDate: task.startDate ?? "",
  deadline: task.deadline ?? "",
  priority: task.priority ?? "medium",
  status: task.status ?? "not-started",
  estimatedHours: task.estimatedHours ? String(formatHours(task.estimatedHours)) : "",
  actualHours: task.actualHours ? String(formatHours(task.actualHours)) : "",
  tags: (task.tags ?? []).join(", "),
  notes: task.notes ?? "",
});

// Converts form values into the data the API expects.
export const formToTask = (form) => ({
  title: form.title.trim(),
  module: form.module.trim(),
  description: form.description.trim(),
  startDate: form.startDate || null,
  deadline: form.deadline,
  priority: form.priority,
  status: form.status,
  estimatedHours: Number(form.estimatedHours || 0),
  actualHours: Number(form.actualHours || 0),
  tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
  notes: form.notes.trim(),
});
