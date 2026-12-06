import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import * as api from "../services/api";
import { UNDO_DELAY_MS } from "../utils/taskOptions";

// Holds the logged-in user's tasks in one place.
// Dashboard, list and calendar all read from here, so tasks are loaded once
// and every view updates immediately after a change.

const TasksContext = createContext(null);

export const TasksProvider = ({ children }) => {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState("");

  // Changing reloadKey runs the loading effect again ("Try again" button).
  const [reloadKey, setReloadKey] = useState(0);

  // Load the user's tasks after login (and on reload).
  // State is only set in the promise callbacks, when the answer arrives.
  useEffect(() => {
    const controller = new AbortController();
    api
      .getTasks(token, controller.signal)
      .then((data) => {
        setTasks(data);
        setError("");
        setStatus("ready");
      })
      .catch((err) => {
        if (err.name === "AbortError") return; // page changed or user logged out
        setError(err.message);
        setStatus("error");
      });
    return () => controller.abort();
  }, [token, reloadKey]);

  const reload = useCallback(() => {
    setStatus("loading");
    setReloadKey((key) => key + 1);
  }, []);

  const addTask = useCallback(
    async (data) => {
      const task = await api.createTask(token, data);
      setTasks((current) => [...current, task]);
      return task;
    },
    [token]
  );

  const editTask = useCallback(
    async (id, data) => {
      const task = await api.updateTask(token, id, data);
      setTasks((current) => current.map((t) => (t._id === id ? task : t)));
      return task;
    },
    [token]
  );

  const changeStatus = useCallback(
    async (id, newStatus) => {
      const task = await api.updateTaskStatus(token, id, newStatus);
      setTasks((current) => current.map((t) => (t._id === id ? task : t)));
      return task;
    },
    [token]
  );

  // ----- Delete with "Undo" -----
  // The task disappears at once, but the DELETE request is only sent after
  // UNDO_DELAY_MS. Until then the user can undo, which simply puts it back.
  const pendingDeletes = useRef(new Map()); // id -> { task, timer }
  const tokenRef = useRef(token);
  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const sendDelete = useCallback(
    async (id, keepalive = false) => {
      const entry = pendingDeletes.current.get(id);
      if (!entry) return;
      clearTimeout(entry.timer);
      pendingDeletes.current.delete(id);
      try {
        await api.deleteTask(tokenRef.current, id, { keepalive });
      } catch (err) {
        // The server did not delete it, so show the task again.
        setTasks((current) => (current.some((t) => t._id === id) ? current : [...current, entry.task]));
        showToast(`Could not delete "${entry.task.title}": ${err.message}`, "danger");
      }
    },
    [showToast]
  );

  const removeTask = useCallback(
    (task) => {
      setTasks((current) => current.filter((t) => t._id !== task._id));
      const timer = setTimeout(() => sendDelete(task._id), UNDO_DELAY_MS);
      pendingDeletes.current.set(task._id, { task, timer });
    },
    [sendDelete]
  );

  const undoRemove = useCallback((id) => {
    const entry = pendingDeletes.current.get(id);
    if (!entry) return false;
    clearTimeout(entry.timer);
    pendingDeletes.current.delete(id);
    setTasks((current) => [...current, entry.task]);
    return true;
  }, []);

  // If the page is closed, or the user logs out, during the undo time,
  // send the waiting deletions straight away.
  useEffect(() => {
    const pending = pendingDeletes.current;
    const flushAll = () => [...pending.keys()].forEach((id) => sendDelete(id, true));
    window.addEventListener("pagehide", flushAll);
    return () => {
      window.removeEventListener("pagehide", flushAll);
      flushAll();
    };
  }, [sendDelete]);

  const value = useMemo(
    () => ({ tasks, status, error, reload, addTask, editTask, changeStatus, removeTask, undoRemove }),
    [tasks, status, error, reload, addTask, editTask, changeStatus, removeTask, undoRemove]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTasks = () => useContext(TasksContext);
