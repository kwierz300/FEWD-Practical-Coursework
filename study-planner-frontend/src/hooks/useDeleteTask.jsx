import { useCallback } from "react";
import { useTasks } from "../context/TasksContext";
import { useToast } from "../context/ToastContext";
import { useConfirm } from "../context/ConfirmContext";
import { UNDO_DELAY_MS } from "../utils/taskOptions";

// Asks "Are you sure?", then deletes the task and shows a message with an
// "Undo" button for a few seconds (see TasksContext).
// Returns true if the task was deleted, false if the user cancelled.
// Used by the task card and the task details page.
export const useDeleteTask = () => {
  const { removeTask, undoRemove } = useTasks();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  return useCallback(
    async (task) => {
      const seconds = UNDO_DELAY_MS / 1000;
      const ok = await confirm({
        title: "Delete task?",
        message: (
          <>
            <p className="mb-2">
              Are you sure you want to delete <strong>"{task.title}"</strong>?
            </p>
            <p className="mb-0 text-body-secondary">
              You will have {seconds} seconds to undo. After that the task is deleted permanently and
              cannot be restored.
            </p>
          </>
        ),
      });
      if (!ok) return false;

      removeTask(task);
      showToast(`"${task.title}" was deleted.`, "dark", {
        actionLabel: "Undo",
        duration: UNDO_DELAY_MS,
        onAction: () => {
          if (undoRemove(task._id)) showToast(`"${task.title}" was restored.`);
        },
      });
      return true;
    },
    [confirm, removeTask, undoRemove, showToast]
  );
};
