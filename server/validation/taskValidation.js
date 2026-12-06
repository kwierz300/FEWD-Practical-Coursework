// Validation rules for study tasks.
// This file has no imports, so the rules can be tested on their own.

export const VALID_STATUS = ["not-started", "underway", "completed"];
export const VALID_PRIORITY = ["low", "medium", "high"];

const LIMITS = {
  title: 100,
  module: 60,
  description: 1000,
  notes: 1000,
  tag: 30,
  tags: 10,
  hours: 1000,
};

// Today's date as "YYYY-MM-DD" in the server's local time.
export const todayString = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

// Checks the format AND that the date really exists (e.g. rejects 2026-02-31).
export const isValidDateString = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  if (year < 2000 || year > 2100) return false;

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const cleanText = (value) => (typeof value === "string" ? value.trim() : "");

// Returns null when the value is not a string or a list of strings.
const cleanTags = (value) => {
  if (value === undefined || value === null || value === "") return [];
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : null;
  if (!list || list.some((tag) => typeof tag !== "string")) return null;
  const tags = list.map((tag) => tag.trim().toLowerCase()).filter(Boolean);
  return [...new Set(tags)];
};

// Accepts numbers and numeric strings only (not true, [] or objects).
const toHours = (raw) => {
  if (raw === undefined || raw === null || raw === "") return 0;
  if (typeof raw === "number") return raw;
  if (typeof raw === "string" && raw.trim() !== "") return Number(raw);
  return NaN;
};

const has = (input, key) => Object.prototype.hasOwnProperty.call(input, key);

/**
 * Validates task data sent by the client.
 *
 * @param {object} input     request body
 * @param {object|null} existing  the saved task when editing, null when creating
 * @param {string} today     "YYYY-MM-DD" (passed in to make testing easy)
 * @returns {{ errors: object, value: object }}
 *   errors: field -> message (empty when valid)
 *   value:  only the allowed, cleaned fields that were sent
 */
export const validateTask = (input, existing = null, today = todayString()) => {
  const errors = {};
  const value = {};
  const isNew = existing === null;
  const data = input && typeof input === "object" ? input : {};

  // Text fields
  const textRules = [
    ["title", true],
    ["module", true],
    ["description", false],
    ["notes", false],
  ];
  for (const [field, required] of textRules) {
    if (!isNew && !has(data, field)) continue;
    const text = cleanText(data[field]);
    if (required && !text) {
      errors[field] = `${field[0].toUpperCase()}${field.slice(1)} is required.`;
    } else if (text.length > LIMITS[field]) {
      errors[field] = `Must be ${LIMITS[field]} characters or fewer.`;
    } else {
      value[field] = text;
    }
  }

  // Deadline (required)
  if (isNew || has(data, "deadline")) {
    const deadline = data.deadline;
    if (!deadline) {
      errors.deadline = "Deadline is required.";
    } else if (!isValidDateString(deadline)) {
      errors.deadline = "Deadline is not a valid date.";
    } else if (deadline < today && (isNew || deadline !== existing.deadline)) {
      // A new or changed deadline cannot be in the past.
      errors.deadline = "Deadline cannot be in the past.";
    } else {
      value.deadline = deadline;
    }
  }

  // Start date (optional)
  if (has(data, "startDate")) {
    const startDate = data.startDate;
    if (startDate === null || startDate === "") {
      value.startDate = null;
    } else if (!isValidDateString(startDate)) {
      errors.startDate = "Start date is not a valid date.";
    } else {
      value.startDate = startDate;
    }
  }

  // Start date must not be after the deadline (checks the final saved values).
  const finalStart = has(value, "startDate") ? value.startDate : existing?.startDate;
  const finalDeadline = has(value, "deadline") ? value.deadline : existing?.deadline;
  if (finalStart && finalDeadline && finalStart > finalDeadline && !errors.startDate) {
    errors.startDate = "Start date must be on or before the deadline.";
  }

  // Priority and status
  if (has(data, "priority") || isNew) {
    const priority = data.priority ?? "medium";
    if (!VALID_PRIORITY.includes(priority)) errors.priority = "Invalid priority.";
    else value.priority = priority;
  }
  if (has(data, "status") || isNew) {
    const status = data.status ?? "not-started";
    if (!VALID_STATUS.includes(status)) errors.status = "Invalid status.";
    else value.status = status;
  }

  // Hours
  for (const field of ["estimatedHours", "actualHours"]) {
    if (!has(data, field) && !isNew) continue;
    const hours = toHours(data[field]);
    if (!Number.isFinite(hours) || hours < 0 || hours > LIMITS.hours) {
      errors[field] = `Must be a number between 0 and ${LIMITS.hours}.`;
    } else {
      value[field] = hours;
    }
  }

  // Tags
  if (has(data, "tags") || isNew) {
    const tags = cleanTags(data.tags);
    if (tags === null) {
      errors.tags = "Tags must be text.";
    } else if (tags.length > LIMITS.tags) {
      errors.tags = `Use ${LIMITS.tags} tags or fewer.`;
    } else if (tags.some((tag) => tag.length > LIMITS.tag)) {
      errors.tags = `Each tag must be ${LIMITS.tag} characters or fewer.`;
    } else {
      value.tags = tags;
    }
  }

  return { errors, value };
};
