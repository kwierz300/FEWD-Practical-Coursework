import { useState } from "react";
import { useTasks } from "../../context/TasksContext";
import { useToast } from "../../context/ToastContext";
import { findOption, STATUS_OPTIONS } from "../../utils/taskOptions";

// Drop-down to change a task's status straight away (used on cards and the details page).
const StatusSelect = ({ task, className = "form-select form-select-sm w-auto", showLabel = false }) => {
  const { changeStatus } = useTasks();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const id = `status-${task._id}`;

  const handleChange = async (event) => {
    const status = event.target.value;
    setBusy(true);
    try {
      await changeStatus(task._id, status);
      showToast(`"${task.title}" is now ${findOption(STATUS_OPTIONS, status).label.toLowerCase()}.`);
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <label className={showLabel ? "form-label small text-muted mb-1" : "visually-hidden"} htmlFor={id}>
        {showLabel ? "Status" : `Status of ${task.title}`}
      </label>
      <select id={id} className={className} value={task.status} onChange={handleChange} disabled={busy}>
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </>
  );
};

export default StatusSelect;
