import { BsHourglassSplit } from "react-icons/bs";
import { formatHours } from "../../utils/dates";

// Planned vs actual hours, e.g. "2 / 5 h" with a small progress bar.
const TimeProgress = ({ task }) => {
  const planned = Number(task.estimatedHours) || 0;
  const actual = Number(task.actualHours) || 0;
  if (!planned && !actual) return null;

  const over = planned > 0 && actual > planned;
  const percent = planned ? Math.min((actual / planned) * 100, 100) : 100;
  const barClass = task.status === "completed" ? "bg-success" : over ? "bg-warning" : "bg-primary";

  return (
    <div className="mt-2">
      <div className="d-flex justify-content-between small">
        <span className="text-muted">
          <BsHourglassSplit aria-hidden="true" /> Time spent
        </span>
        <span className={over ? "text-warning-emphasis fw-semibold" : "text-muted"}>
          {formatHours(actual)} / {planned ? formatHours(planned) : "?"} h{over && " (over plan)"}
        </span>
      </div>
      <div
        className="progress mt-1"
        role="progressbar"
        aria-label={`Time spent on ${task.title}`}
        aria-valuenow={Math.round(percent)}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuetext={`${formatHours(actual)} of ${planned || "unknown"} planned hours${over ? ", over plan" : ""}`}
        style={{ height: "0.35rem" }}
      >
        <div className={`progress-bar ${barClass}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};

export default TimeProgress;
