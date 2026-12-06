import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { BsArrowLeft, BsCalendarEvent, BsClockHistory, BsFiles, BsPencil, BsPlayCircle, BsTrash } from "react-icons/bs";
import { useTasks } from "../context/TasksContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { useDeleteTask } from "../hooks/useDeleteTask";
import { daysSinceUpdate, deadlineInfo, formatDate, isStale, urgencyLevel } from "../utils/dates";
import { actualProgress, expectedProgress, scheduleStatus, SCHEDULE_LABELS } from "../utils/schedule";
import { PriorityBadge, StatusBadge } from "../components/tasks/Badges";
import StatusSelect from "../components/tasks/StatusSelect";
import TimerButton from "../components/tasks/TimerButton";
import TimeProgress from "../components/tasks/TimeProgress";
import { EmptyState, ErrorMessage, Loading } from "../components/common/StatusMessages";

const TONE_TEXT = { danger: "text-danger", warning: "text-warning-emphasis", primary: "text-primary", success: "text-success", secondary: "text-muted" };
const SCHEDULE_TONE = { done: "success", upcoming: "secondary", "on-track": "primary", behind: "danger" };

// A label + value row in the details list.
const Detail = ({ label, children }) => (
  <div className="row mx-0 py-2 border-bottom detail-row">
    <dt className="col-sm-4 ps-0 text-muted fw-normal">{label}</dt>
    <dd className="col-sm-8 pe-0 mb-0">{children}</dd>
  </div>
);

// Read-only view of one task (/tasks/:id). Clicking a task in the calendar,
// timeline, dashboard or board opens this page; editing is a separate step.
const TaskDetailPage = () => {
  const { id } = useParams();
  const { tasks, status, error, reload } = useTasks();
  const deleteTask = useDeleteTask();
  const navigate = useNavigate();
  const location = useLocation();
  const task = tasks.find((t) => t._id === id);
  usePageTitle(task ? task.title : "Task");

  // Where "Back" goes: the page the user came from (calendar, dashboard…), or the task list.
  const backTo = location.state?.from || "/tasks";
  const here = location.pathname;

  if (status === "loading") return <Loading />;
  if (status === "error") return <ErrorMessage message={error} onRetry={reload} />;
  if (!task) {
    return (
      <EmptyState title="Task not found">
        <p>It may have been deleted.</p>
        <Link className="btn btn-primary" to="/tasks">
          Back to tasks
        </Link>
      </EmptyState>
    );
  }

  const due = deadlineInfo(task);
  const schedule = scheduleStatus(task);
  const progress = Math.round(actualProgress(task) * 100);
  const expected = Math.round(expectedProgress(task) * 100);

  const handleDelete = async () => {
    // Asks "Are you sure?" first; leave the page only if the task was deleted.
    if (await deleteTask(task)) navigate(backTo);
  };

  return (
    <section>
      <Link to={backTo} className="btn btn-link px-0 mb-2 text-decoration-none">
        <BsArrowLeft aria-hidden="true" /> Back
      </Link>

      <article className={`card task-detail priority-${task.priority} urgency-${urgencyLevel(task)}`}>
        <div className="card-body p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-2">
            <div>
              <h1 className={`h3 mb-1 ${task.status === "completed" ? "text-decoration-line-through text-muted" : ""}`}>
                {task.title}
              </h1>
              <Link to={`/tasks?module=${encodeURIComponent(task.module)}`} className="text-muted text-decoration-none">
                {task.module}
              </Link>
            </div>
            <div className="d-flex flex-wrap gap-1">
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={task.status} />
              <span className={`badge rounded-pill text-bg-${SCHEDULE_TONE[schedule]}`}>{SCHEDULE_LABELS[schedule]}</span>
            </div>
          </div>

          {isStale(task) && (
            <div className="alert alert-warning py-2 small mb-3" role="status">
              <BsClockHistory aria-hidden="true" /> Not touched for {daysSinceUpdate(task)} days – is this task forgotten?
            </div>
          )}

          {/* Actions */}
          <div className="d-flex flex-wrap align-items-end gap-2 py-3 border-top border-bottom mb-3">
            <div>
              <StatusSelect task={task} showLabel />
            </div>
            <TimerButton task={task} />
            <div className="ms-auto d-flex flex-wrap gap-2">
              <Link className="btn btn-outline-primary" to={`/tasks/${task._id}/edit`} state={{ from: here, returnState: location.state }}>
                <BsPencil aria-hidden="true" /> Edit
              </Link>
              <Link className="btn btn-outline-secondary" to={`/tasks/new?copy=${task._id}`} state={{ from: here, returnState: location.state }}>
                <BsFiles aria-hidden="true" /> Copy
              </Link>
              <button type="button" className="btn btn-outline-danger" onClick={handleDelete}>
                <BsTrash aria-hidden="true" /> Delete
              </button>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-7">
              <h2 className="h6 text-muted">Description</h2>
              <p className="task-description">{task.description || <span className="text-muted">No description.</span>}</p>
              {task.notes && (
                <>
                  <h2 className="h6 text-muted mt-3">Notes</h2>
                  <p className="task-description">{task.notes}</p>
                </>
              )}
              {task.tags?.length > 0 && (
                <ul className="list-inline mb-0 mt-3" aria-label="Tags">
                  {task.tags.map((tag) => (
                    <li key={tag} className="list-inline-item">
                      <Link to={`/tasks?tag=${encodeURIComponent(tag)}`} className="badge text-bg-light border fw-normal tag-button text-decoration-none">
                        #{tag}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="col-12 col-lg-5">
              <dl className="mb-3">
                <Detail label="Deadline">
                  <BsCalendarEvent aria-hidden="true" /> <time dateTime={task.deadline}>{formatDate(task.deadline)}</time>
                  <div className={`small fw-semibold ${TONE_TEXT[due.tone]}`}>{due.text}</div>
                </Detail>
                <Detail label="Start date">
                  {task.startDate ? (
                    <>
                      <BsPlayCircle aria-hidden="true" /> <time dateTime={task.startDate}>{formatDate(task.startDate)}</time>
                    </>
                  ) : (
                    <span className="text-muted">Not set</span>
                  )}
                </Detail>
                <Detail label="Progress">
                  {progress}% done
                  {(schedule === "on-track" || schedule === "behind") && (
                    <span className="text-muted"> · should be about {expected}%</span>
                  )}
                </Detail>
                {task.updatedAt && !Number.isNaN(new Date(task.updatedAt).getTime()) && (
                  <Detail label="Last changed">
                    {new Date(task.updatedAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                  </Detail>
                )}
              </dl>
              <TimeProgress task={task} />
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};

export default TaskDetailPage;
