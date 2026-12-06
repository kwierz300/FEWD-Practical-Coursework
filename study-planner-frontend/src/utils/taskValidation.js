// Client-side checks give instant feedback in the form.
// The server repeats the same checks, because client code can be bypassed.
import { isValidISODate, todayISO } from "./dates.js";

export const validateTaskForm = (form, { isNew, originalDeadline } = {}) => {
  const errors = {};
  const today = todayISO();

  if (!form.title.trim()) errors.title = "Title is required.";
  else if (form.title.trim().length > 100) errors.title = "Must be 100 characters or fewer.";

  if (!form.module.trim()) errors.module = "Module is required.";
  else if (form.module.trim().length > 60) errors.module = "Must be 60 characters or fewer.";

  if (form.description.length > 1000) errors.description = "Must be 1000 characters or fewer.";
  if (form.notes.length > 1000) errors.notes = "Must be 1000 characters or fewer.";

  if (!form.deadline) {
    errors.deadline = "Deadline is required.";
  } else if (!isValidISODate(form.deadline)) {
    errors.deadline = "Enter a valid date.";
  } else if (form.deadline < today && (isNew || form.deadline !== originalDeadline)) {
    errors.deadline = "Deadline cannot be in the past.";
  }

  if (form.startDate) {
    if (!isValidISODate(form.startDate)) {
      errors.startDate = "Enter a valid date.";
    } else if (form.deadline && isValidISODate(form.deadline) && form.startDate > form.deadline) {
      errors.startDate = "Start date must be on or before the deadline.";
    }
  }

  for (const field of ["estimatedHours", "actualHours"]) {
    const hours = Number(form[field] || 0);
    if (!Number.isFinite(hours) || hours < 0 || hours > 1000) {
      errors[field] = "Enter a number between 0 and 1000.";
    }
  }

  return errors;
};
