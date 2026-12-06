// Handles API requests for creating, viewing, updating and deleting tasks.

import express from "express";

import {
  createTask,
  getTasksByUser,
  findTaskForUser,
  updateTask,
  deleteTask,
} from "../models/taskModel.js";
import { validateTask, VALID_STATUS } from "../validation/taskValidation.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = express.Router();

// All task routes need a logged-in user.
router.use(authenticate);

// Return the same response for missing tasks and tasks owned by another user.
const notFound = (res) => res.status(404).json({ error: "Task not found." });
const invalid = (res, details) =>
  res.status(400).json({ error: "Please correct the highlighted fields.", details });

// GET all tasks of the logged-in user
router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(await getTasksByUser(req.user.userId));
  })
);

// GET one task
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const task = await findTaskForUser(req.params.id, req.user.userId);
    if (!task) return notFound(res);
    res.json(task);
  })
);

// CREATE a task
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { errors, value } = validateTask(req.body, null);
    if (Object.keys(errors).length) return invalid(res, errors);

    // Take ownership from the verified token, never from the request body.
    const task = await createTask(req.user.userId, value);
    res.status(201).json(task);
  })
);

// UPDATE a task (only the fields that were sent)
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const existing = await findTaskForUser(req.params.id, req.user.userId);
    if (!existing) return notFound(res);

    const { errors, value } = validateTask(req.body, existing);
    if (Object.keys(errors).length) return invalid(res, errors);

    res.json(await updateTask(req.params.id, req.user.userId, value));
  })
);

// CHANGE only the status
router.patch(
  "/:id/status",
  asyncHandler(async (req, res) => {
    const { status } = req.body ?? {};
    if (!VALID_STATUS.includes(status)) {
      return invalid(res, { status: "Invalid status." });
    }

    const task = await updateTask(req.params.id, req.user.userId, { status });
    if (!task) return notFound(res);
    res.json(task);
  })
);

// DELETE a task
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const removed = await deleteTask(req.params.id, req.user.userId);
    if (!removed) return notFound(res);
    res.json({ message: "Task deleted." });
  })
);

export default router;
