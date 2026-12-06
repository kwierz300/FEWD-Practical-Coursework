import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { useTasks } from "./TasksContext";
import { useToast } from "./ToastContext";
import { formatDuration, formatHours } from "../utils/dates";

// Study timer: Start on a task, Stop adds the time to "Hours spent".
// Only one timer runs at a time. It is saved in localStorage (per user),
// so it keeps running after a page refresh.

const TimerContext = createContext(null);
const MAX_HOURS = 12; // protects against a timer that was forgotten overnight
const HOUR_MS = 60 * 60 * 1000;

const readTimer = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved?.taskId && saved?.startedAt ? saved : null;
  } catch {
    return null;
  }
};

export const TimerProvider = ({ children }) => {
  const { username } = useAuth();
  const { tasks, editTask, changeStatus } = useTasks();
  const { showToast } = useToast();
  const storageKey = `studyPlannerTimer:${username}`;
  const [saved, setSaved] = useState(() => readTimer(storageKey));
  const stopping = useRef(false); // blocks a second Stop while the first is saving

  useEffect(() => {
    try {
      if (saved) localStorage.setItem(storageKey, JSON.stringify(saved));
      else localStorage.removeItem(storageKey);
    } catch {
      // storage may be blocked; the timer still works until the page is closed
    }
  }, [saved, storageKey]);

  // The timer only counts if its task still exists (it may have been deleted).
  const activeTask = saved ? tasks.find((task) => task._id === saved.taskId) ?? null : null;
  const timer = useMemo(() => (activeTask ? { ...saved, task: activeTask } : null), [saved, activeTask]);

  // Returns true when the time was saved (or there was no timer).
  const stop = useCallback(async () => {
    if (!timer) return true;
    if (stopping.current) return false;
    stopping.current = true;
    const elapsed = Date.now() - timer.startedAt;
    const capped = elapsed > MAX_HOURS * HOUR_MS;
    const hours = capped ? MAX_HOURS : elapsed / HOUR_MS;
    const total = formatHours((Number(timer.task.actualHours) || 0) + hours);

    try {
      await editTask(timer.task._id, { actualHours: total });
      setSaved(null); // clear the timer only after the hours are saved
      showToast(
        capped
          ? `The timer ran for more than ${MAX_HOURS} h, so only ${MAX_HOURS} h were added to "${timer.task.title}".`
          : `${formatDuration(elapsed)} added to "${timer.task.title}".`,
        capped ? "warning" : "success"
      );
      return true;
    } catch (err) {
      // Keep the timer, so no study time is lost – the user can press Stop again.
      showToast(`${err.message} The timer is still running – press Stop to try again.`, "danger");
      return false;
    } finally {
      stopping.current = false;
    }
  }, [timer, editTask, showToast]);

  const start = useCallback(
    async (task) => {
      if (timer && !(await stop())) return; // save the previous task first; stop here if that failed
      setSaved({ taskId: task._id, startedAt: Date.now() });
      showToast(`Timer started for "${task.title}".`);
      // Starting work means the task is underway – no need to change it by hand.
      if (task.status === "not-started") {
        try {
          await changeStatus(task._id, "underway");
        } catch (err) {
          showToast(err.message, "danger");
        }
      }
    },
    [timer, stop, changeStatus, showToast]
  );

  const value = useMemo(() => ({ timer, start, stop }), [timer, start, stop]);
  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTimer = () => useContext(TimerContext);
