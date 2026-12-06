// Displays an overview of study tasks, deadlines, progress and workload.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TasksContext";
import { getModuleProgress, getTaskStats, getTimeStats, getUpcomingTasks, getWeeklyWorkload } from "../utils/stats";
import { deadlineInfo, formatDate, todayISO } from "../utils/dates";
import { PriorityBadge } from "../components/tasks/Badges";
import WorkloadChart from "../components/dashboard/WorkloadChart";
import { getScheduleSummary, SCHEDULE_LABELS } from "../utils/schedule";
import { matchesDeadline } from "../utils/taskFilters";
import { usePageTitle } from "../hooks/usePageTitle";
import {
  BsCheckCircle,
  BsClock,
  BsCollection,
  BsExclamationTriangle,
  BsPlusLg,
  BsStopwatch,
  BsXLg,
} from "react-icons/bs";
import { EmptyState, ErrorMessage, Loading } from "../components/common/StatusMessages";

const TONE_TEXT = { danger: "text-danger", warning: "text-warning-emphasis", primary: "text-primary", success: "text-success", secondary: "text-muted" };

// One clickable summary number. Each card opens the task list with a matching filter.
const StatCard = ({ label, value, detail, to, tone = "", Icon }) => (
  <div className="col-6 col-lg-3">
    <Link to={to} className="card stat-card h-100 text-decoration-none">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div className="small text-muted">{label}</div>
          {Icon && <Icon className={`stat-icon ${tone}`} aria-hidden="true" />}
        </div>
        <div className={`stat-value ${tone}`}>{value}</div>
        {detail && <div className="small text-muted">{detail}</div>}
      </div>
    </Link>
  </div>
);

// IDs of overdue tasks the user has already been told about (saved per user).
const readSeen = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const Dashboard = () => {
  usePageTitle("Dashboard");
  const { username } = useAuth();
  const { tasks, status, error, reload } = useTasks();
  const seenKey = `studyPlannerOverdueSeen:${username}`;
  const [seenOverdue, setSeenOverdue] = useState(() => readSeen(seenKey));

  // Calculate the dashboard summaries from shared tasks instead of storing duplicate totals.
  const stats = useMemo(() => getTaskStats(tasks), [tasks]);
  const upcoming = useMemo(() => getUpcomingTasks(tasks), [tasks]);
  const modules = useMemo(() => getModuleProgress(tasks), [tasks]);
  const workload = useMemo(() => getWeeklyWorkload(tasks), [tasks]);
  const time = useMemo(() => getTimeStats(tasks), [tasks]);
  const schedule = useMemo(() => getScheduleSummary(tasks), [tasks]);

  // The overdue banner is shown only for overdue tasks the user has not seen yet.
  // "Show overdue" or the X marks them as seen; a newly overdue task shows it again.
  const overdueIds = useMemo(
    () => tasks.filter((task) => matchesDeadline(task, "overdue")).map((task) => task._id),
    [tasks]
  );
  const hasUnseenOverdue = overdueIds.some((id) => !seenOverdue.includes(id));
  const markOverdueSeen = () => {
    const next = [...new Set([...seenOverdue, ...overdueIds])];
    setSeenOverdue(next);
    try {
      localStorage.setItem(seenKey, JSON.stringify(next));
    } catch {
      // storage may be blocked; the banner is still hidden for this visit
    }
  };

  if (status === "loading") return <Loading text="Loading your tasks..." />;
  if (status === "error") return <ErrorMessage message={error} onRetry={reload} />;

  const percent = (n) => (stats.total ? (n / stats.total) * 100 : 0);

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="h3 mb-0">Hello, {username}</h1>
          <p className="text-muted mb-0">{formatDate(todayISO(), { weekday: "long", month: "long" })}</p>
        </div>
        <Link className="btn btn-primary" to="/tasks/new" state={{ from: "/dashboard" }}>
          <BsPlusLg aria-hidden="true" /> New task
        </Link>
      </div>

      {hasUnseenOverdue && (
        <div className="alert alert-danger d-flex flex-wrap align-items-center gap-2" role="alert">
          <BsExclamationTriangle aria-hidden="true" />
          <span className="me-auto">
            You have <strong>{stats.overdueCount}</strong> overdue task{stats.overdueCount === 1 ? "" : "s"}.
          </span>
          <Link className="btn btn-sm btn-danger" to="/tasks?deadline=overdue" onClick={markOverdueSeen}>
            Show overdue
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-link text-danger p-1"
            onClick={markOverdueSeen}
            aria-label="Hide this message"
          >
            <BsXLg aria-hidden="true" />
          </button>
        </div>
      )}

      {tasks.length === 0 ? (
        <EmptyState title="Welcome to your study planner">
          <p>Add your first task to see your progress and deadlines here.</p>
          <Link className="btn btn-primary" to="/tasks/new">
            Create a task
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <StatCard label="All tasks" value={stats.total} detail={`${stats.byStatus.underway} underway`} to="/tasks" Icon={BsCollection} />
            <StatCard
              label="Completed"
              value={`${stats.completionRate}%`}
              detail={`${stats.completed} of ${stats.total} tasks`}
              to="/tasks?status=completed"
              tone="text-success"
              Icon={BsCheckCircle}
            />
            <StatCard
              label="Overdue"
              value={stats.overdueCount}
              detail={stats.overdueCount ? "Needs attention" : "Nothing overdue"}
              to="/tasks?deadline=overdue"
              tone={stats.overdueCount ? "text-danger" : ""}
              Icon={BsExclamationTriangle}
            />
            <StatCard
              label="Due in next 7 days"
              value={stats.dueThisWeekCount}
              detail={`${stats.hoursThisWeek} h planned work`}
              to="/tasks?deadline=week&hideCompleted=1"
              tone="text-primary"
              Icon={BsClock}
            />
          </div>

          <div className="mb-4">
            <WorkloadChart weeks={workload} />
          </div>

          <div className="row g-3">
            <div className="col-12 col-lg-7">
              <div className="card h-100">
                <div className="card-header bg-body d-flex justify-content-between align-items-center py-3">
                  <h2 className="h6 mb-0">Upcoming deadlines</h2>
                  <Link to="/calendar" className="small">
                    Open calendar
                  </Link>
                </div>
                {upcoming.length === 0 ? (
                  <p className="card-body text-muted mb-0">All tasks are completed. Well done!</p>
                ) : (
                  <ul className="list-group list-group-flush">
                    {upcoming.map((task) => {
                      const due = deadlineInfo(task);
                      return (
                        <li key={task._id} className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
                          <div>
                            <Link
                              to={`/tasks/${task._id}`}
                              state={{ from: "/dashboard" }}
                              className="fw-semibold text-decoration-none"
                            >
                              {task.title}
                            </Link>
                            <div className="small text-muted">
                              {task.module} · {formatDate(task.deadline)}
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <PriorityBadge priority={task.priority} />
                            <span className={`small fw-semibold ${TONE_TEXT[due.tone]}`}>{due.text}</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div className="card mb-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h2 className="h6 mb-0">Schedule</h2>
                    <Link to="/calendar?view=timeline" className="small">
                      Open timeline
                    </Link>
                  </div>
                  <ul className="list-inline mb-0">
                    {["behind", "on-track", "upcoming"].map((key) => (
                      <li key={key} className="list-inline-item mb-1">
                        <span className={`schedule-chip is-${key}`}>
                          <strong>{schedule[key]}</strong> {SCHEDULE_LABELS[key].toLowerCase()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="card mb-3">
                <div className="card-body">
                  <h2 className="h6">Progress by status</h2>
                  <div
                    className="progress-stacked my-3"
                    role="img"
                    aria-label={`${stats.byStatus["not-started"]} not started, ${stats.byStatus.underway} underway, ${stats.completed} completed`}
                  >
                    <div className="progress" style={{ width: `${percent(stats.completed)}%` }}>
                      <div className="progress-bar bg-success" />
                    </div>
                    <div className="progress" style={{ width: `${percent(stats.byStatus.underway)}%` }}>
                      <div className="progress-bar bg-primary" />
                    </div>
                    <div className="progress" style={{ width: `${percent(stats.byStatus["not-started"])}%` }}>
                      <div className="progress-bar bg-secondary bg-opacity-50" />
                    </div>
                  </div>
                  <ul className="list-unstyled small mb-0 d-flex flex-wrap gap-3">
                    <li><span className="legend-dot bg-success" /> Completed: {stats.completed}</li>
                    <li><span className="legend-dot bg-primary" /> Underway: {stats.byStatus.underway}</li>
                    <li><span className="legend-dot bg-secondary bg-opacity-50" /> Not started: {stats.byStatus["not-started"]}</li>
                  </ul>
                </div>
              </div>

              <div className="card mb-3">
                <div className="card-body">
                  <h2 className="h6 mb-3">
                    <BsStopwatch aria-hidden="true" /> Planned vs actual time
                  </h2>
                  <div className="d-flex gap-4 mb-2">
                    <div>
                      <div className="small text-muted">Planned</div>
                      <div className="fs-5 fw-semibold">{time.planned} h</div>
                    </div>
                    <div>
                      <div className="small text-muted">Spent so far</div>
                      <div className="fs-5 fw-semibold">{time.actual} h</div>
                    </div>
                  </div>
                  <p className="small text-muted mb-0">
                    {time.accuracy === null
                      ? "Complete a task with planned hours to compare your plan with the real time."
                      : `Completed tasks took ${time.doneActual} h of ${time.donePlanned} h planned (${time.accuracy}% of the plan).`}
                  </p>
                </div>
              </div>

              <div className="card">
                <div className="card-body">
                  <h2 className="h6 mb-3">Progress by module</h2>
                  <ul className="list-unstyled mb-0">
                    {modules.map((module) => (
                      <li key={module.module} className="mb-3">
                        <div className="d-flex justify-content-between small mb-1">
                          <Link to={`/tasks?module=${encodeURIComponent(module.module)}`} className="text-decoration-none">
                            {module.module}
                          </Link>
                          <span className="text-muted">
                            {module.completed}/{module.total} done
                          </span>
                        </div>
                        <div
                          className="progress"
                          role="progressbar"
                          aria-label={`${module.module} progress`}
                          aria-valuenow={module.percent}
                          aria-valuemin="0"
                          aria-valuemax="100"
                          style={{ height: "0.5rem" }}
                        >
                          <div className="progress-bar bg-success" style={{ width: `${module.percent}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default Dashboard;
