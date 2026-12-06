// Creates, reads, updates and deletes tasks in the database.

import { taskDB } from "../db/database.js";
import { v4 as uuidv4 } from "uuid";

// Every query includes userId, so a user can only ever reach their own tasks.

export const createTask = (userId, data) => {
  const now = new Date();
  return taskDB.insert({
    _id: uuidv4(),
    userId,
    title: data.title,
    module: data.module,
    description: data.description ?? "",
    startDate: data.startDate ?? null,
    deadline: data.deadline,
    priority: data.priority ?? "medium",
    status: data.status ?? "not-started",
    tags: data.tags ?? [],
    estimatedHours: data.estimatedHours ?? 0,
    actualHours: data.actualHours ?? 0,
    notes: data.notes ?? "",
    createdAt: now,
    updatedAt: now,
  });
};

export const getTasksByUser = (userId) =>
  taskDB.find({ userId }).sort({ deadline: 1 });

export const findTaskForUser = (id, userId) =>
  taskDB.findOne({ _id: id, userId });

// Returns the updated task, or null if it does not belong to this user.
export const updateTask = async (id, userId, changes) => {
  const count = await taskDB.update(
    { _id: id, userId },
    { $set: { ...changes, updatedAt: new Date() } }
  );
  return count === 0 ? null : findTaskForUser(id, userId);
};

// Returns the number of removed tasks (0 or 1).
export const deleteTask = (id, userId) => taskDB.remove({ _id: id, userId });
