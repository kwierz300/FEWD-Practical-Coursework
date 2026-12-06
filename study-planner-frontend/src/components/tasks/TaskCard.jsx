// Displays a task and its details, with controls for managing it.

import { Link, useLocation } from "react-router-dom";
import { BsCalendarEvent, BsClockHistory, BsFiles, BsPencil, BsPlayCircle, BsTrash } from "react-icons/bs";
import { daysSinceUpdate, deadlineInfo, formatDate, isStale, urgencyLevel } from "../../utils/dates";
import { scheduleStatus, SCHEDULE_LABELS } from "../../utils/schedule";
import { PriorityBadge, StatusBadge } from "./Badges";
import TimerButton from "./TimerButton";
import TimeProgress from "./TimeProgress";
import StatusSelect from "./StatusSelect";
import { useDeleteTask } from "../../hooks/useDeleteTask";

const TONE_TEXT = {
  danger: "text-danger",
  warning: "text-warning-emphasis",
  primary: "text-primary",
  success: "text-success",
  secondary: "text-muted",
};

const TaskCard = ({ task, onFilter }) => {
  const location = useLocation();
  const deleteTask = useDeleteTask();

  // Derive urgency and schedule indicators from the saved dates, status and hours.
  const due = deadlineInfo(task);
  const isCompleted = task.status === "completed";
  const urgency = urgencyLevel(task);
  const stale = isStale(task);
  const schedule = scheduleStatus(task);
  const from = location.pathname + location.search;

  return (
    <article
      className={`card task-card h-100 priority-${task.priority} urgency-${urgency} ${isCompleted ? "is-completed" : ""}`}
    >
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <h3 className="h6 mb-1 task-title">
              <Link to={`/tasks/${task._id}`} state={{ from }} className="text-reset text-decoration-none stretched-title">
                {task.title}
              </Link>
            </h3>
            {onFilter ? (
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-muted text-decoration-none filter-link"
                onClick={() => onFilter("module", task.module)}
                title={`Show only ${task.module} tasks`}
              >
                {task.module}
              </button>
            ) : (
              <div className="small text-muted">{task.module}</div>
            )}
          </div>
          <div className="d-flex flex-wrap justify-content-end gap-1">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </div>

        {(stale || schedule === "behind") && (
          <div className="d-flex flex-wrap gap-1 mt-2">
            {schedule === "behind" && (
              <span className="badge text-bg-danger bg-opacity-75" title="Less progress than expected for today">
                {SCHEDULE_LABELS.behind}
              </span>
            )}
            {stale && (
              <span className="badge text-bg-warning" title="This open task has not been changed for a while">
                <BsClockHistory aria-hidden="true" /> Not touched for {daysSinceUpdate(task)} days
              </span>
            )}
          </div>
        )}

        {task.description && <p className="small mt-2 mb-2 task-description">{task.description}</p>}

        <div className="d-flex flex-wrap gap-3 small mt-auto pt-2">
          <span className={`fw-semibold ${TONE_TEXT[due.tone]}`}>{due.text}</span>
          <span className="text-muted">
            <BsCalendarEvent aria-hidden="true" /> <time dateTime={task.deadline}>{formatDate(task.deadline)}</time>
          </span>
          {task.startDate && (
            <span className="text-muted">
              <BsPlayCircle aria-hidden="true" /> Start <time dateTime={task.startDate}>{formatDate(task.startDate)}</time>
            </span>
          )}
        </div>

        <TimeProgress task={task} />

        {task.tags?.length > 0 && (
          <ul className="list-inline mb-0 mt-2" aria-label="Tags">
            {task.tags.map((tag) => (
              <li key={tag} className="list-inline-item">
                {onFilter ? (
                  <button
                    type="button"
                    className="badge text-bg-light border fw-normal tag-button"
                    onClick={() => onFilter("tag", tag)}
                    aria-label={`Show only tasks tagged ${tag}`}
                  >
                    #{tag}
                  </button>
                ) : (
                  <span className="badge text-bg-light border fw-normal">#{tag}</span>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="d-flex flex-wrap align-items-center gap-2 border-top pt-2 mt-3">
          <StatusSelect task={task} />

          <TimerButton task={task} />

          <div className="ms-auto d-flex flex-wrap gap-1">
            <Link
              className="btn btn-sm btn-outline-primary"
              to={`/tasks/${task._id}/edit`}
              state={{ from }}
              aria-label={`Edit ${task.title}`}
            >
              <BsPencil aria-hidden="true" /> <span className="d-none d-sm-inline">Edit</span>
            </Link>
            <Link
              className="btn btn-sm btn-outline-secondary"
              to={`/tasks/new?copy=${task._id}`}
              state={{ from }}
              aria-label={`Copy ${task.title}`}
              title="Create a new task based on this one"
            >
              <BsFiles aria-hidden="true" /> <span className="d-none d-sm-inline">Copy</span>
            </Link>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => deleteTask(task)}
              aria-label={`Delete ${task.title}`}
            >
              <BsTrash aria-hidden="true" /> <span className="d-none d-sm-inline">Delete</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default TaskCard;
