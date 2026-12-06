import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTasks } from "../../context/TasksContext";
import { useToast } from "../../context/ToastContext";
import { STATUS_OPTIONS } from "../../utils/taskOptions";
import { deadlineInfo, urgencyLevel } from "../../utils/dates";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import { PriorityBadge } from "./Badges";
import TimerButton from "./TimerButton";

// Kanban board: one column per status.
// Cards can be dragged between columns (HTML5 drag and drop, no library).
// The arrow buttons do the same thing for keyboard and touch-screen users.

const TONE_TEXT = { danger: "text-danger", warning: "text-warning-emphasis", primary: "text-primary", success: "text-success", secondary: "text-muted" };

const BoardCard = ({ task, previous, next, onMove, dragging, onDragStart, onDragEnd, from, onFilter }) => {
  const due = deadlineInfo(task);

  return (
    <article
      className={`card board-card priority-${task.priority} urgency-${urgencyLevel(task)} ${dragging ? "is-dragging" : ""}`}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="card-body p-2">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <Link
            to={`/tasks/${task._id}`}
            state={{ from }}
            className={`fw-semibold small text-decoration-none ${task.status === "completed" ? "text-decoration-line-through text-muted" : ""}`}
          >
            {task.title}
          </Link>
          <PriorityBadge priority={task.priority} />
        </div>
        <button
          type="button"
          className="btn btn-link btn-sm p-0 text-muted text-decoration-none filter-link"
          onClick={() => onFilter?.("module", task.module)}
          title={`Show only ${task.module} tasks`}
        >
          {task.module}
        </button>
        <div className="d-flex justify-content-between align-items-center mt-1">
          <span className={`small fw-semibold ${TONE_TEXT[due.tone]}`}>{due.text}</span>
          <span className="d-flex gap-1">
            <TimerButton task={task} compact />
            {previous && (
              <button
                type="button"
                className="btn btn-sm btn-light board-move"
                onClick={() => onMove(previous.value)}
                aria-label={`Move ${task.title} to ${previous.label}`}
                title={`Move to ${previous.label}`}
              >
                <BsChevronLeft />
              </button>
            )}
            {next && (
              <button
                type="button"
                className="btn btn-sm btn-light board-move"
                onClick={() => onMove(next.value)}
                aria-label={`Move ${task.title} to ${next.label}`}
                title={`Move to ${next.label}`}
              >
                <BsChevronRight />
              </button>
            )}
          </span>
        </div>
      </div>
    </article>
  );
};

const TaskBoard = ({ tasks, onFilter }) => {
  const { changeStatus } = useTasks();
  const { showToast } = useToast();
  const location = useLocation();
  const [draggedId, setDraggedId] = useState(null);
  const [overColumn, setOverColumn] = useState(null);
  const from = location.pathname + location.search;

  const move = async (task, status) => {
    if (task.status === status) return;
    const label = STATUS_OPTIONS.find((option) => option.value === status).label;
    try {
      await changeStatus(task._id, status);
      showToast(`"${task.title}" moved to ${label}.`);
    } catch (err) {
      showToast(err.message, "danger");
    }
  };

  const handleDrop = (event, status) => {
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain");
    const task = tasks.find((t) => t._id === id);
    setOverColumn(null);
    setDraggedId(null);
    if (task) move(task, status);
  };

  return (
    <div className="row g-3">
      {STATUS_OPTIONS.map((column, index) => {
        const columnTasks = tasks.filter((task) => task.status === column.value);
        return (
          <div className="col-12 col-md-4" key={column.value}>
            <section
              className={`board-column h-100 ${overColumn === column.value ? "is-over" : ""}`}
              aria-labelledby={`column-${column.value}`}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setOverColumn(column.value);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOverColumn(null);
              }}
              onDrop={(event) => handleDrop(event, column.value)}
            >
              <h2 id={`column-${column.value}`} className="h6 d-flex justify-content-between align-items-center mb-3">
                <span>
                  <span className={`legend-dot bg-${column.tone}`} /> {column.label}
                </span>
                <span className="badge rounded-pill text-bg-light border">{columnTasks.length}</span>
              </h2>

              <ul className="list-unstyled mb-0 d-grid gap-2">
                {columnTasks.map((task) => (
                  <li key={task._id}>
                    <BoardCard
                      task={task}
                      previous={STATUS_OPTIONS[index - 1]}
                      next={STATUS_OPTIONS[index + 1]}
                      onMove={(status) => move(task, status)}
                      dragging={draggedId === task._id}
                      from={from}
                      onFilter={onFilter}
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", task._id);
                        event.dataTransfer.effectAllowed = "move";
                        setDraggedId(task._id);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setOverColumn(null);
                      }}
                    />
                  </li>
                ))}
              </ul>

              {columnTasks.length === 0 && (
                <p className="board-empty small text-muted text-center mb-0">Drag a task here</p>
              )}
            </section>
          </div>
        );
      })}
    </div>
  );
};

export default TaskBoard;
