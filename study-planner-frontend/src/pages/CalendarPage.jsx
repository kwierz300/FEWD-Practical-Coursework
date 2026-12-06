import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BsBarChartSteps, BsCalendar3, BsCheckCircleFill, BsChevronLeft, BsChevronRight, BsCircle, BsPlayCircleFill, BsPlusLg } from "react-icons/bs";
import { useTasks } from "../context/TasksContext";
import { useTaskFilters } from "../hooks/useTaskFilters";
import { usePageTitle } from "../hooks/usePageTitle";
import { filterTasks, getModules, getTags } from "../utils/taskFilters";
import { buildMonthGrid, DAY_LEVEL_LABELS, groupByDeadline, monthLabel, shiftMonth } from "../utils/calendar";
import TaskFilters from "../components/tasks/TaskFilters";
import MonthGrid from "../components/calendar/MonthGrid";
import AgendaList from "../components/calendar/AgendaList";
import TimelineView from "../components/timeline/TimelineView";
import { ErrorMessage, Loading } from "../components/common/StatusMessages";

// Calendar page with two time-based views of the same (filtered) tasks:
//  - Month: each task on its deadline day
//  - Timeline: a bar from start date to deadline, with progress (Gantt style)
// The open view is kept in the URL (?view=timeline).

const currentMonth = () => {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
};

const CalendarPage = () => {
  const { tasks, status, error, reload } = useTasks();
  const { filters, view: viewParam, setFilter, setView, clearFilters } = useTaskFilters();
  const view = viewParam === "timeline" ? "timeline" : "month";
  usePageTitle(view === "timeline" ? "Timeline" : "Calendar");
  const location = useLocation();
  const [month, setMonth] = useState(currentMonth);

  const modules = useMemo(() => getModules(tasks), [tasks]);
  const tags = useMemo(() => getTags(tasks), [tasks]);
  const visibleTasks = useMemo(() => filterTasks(tasks, filters), [tasks, filters]);
  const tasksByDate = useMemo(() => groupByDeadline(visibleTasks), [visibleTasks]);
  const weeks = useMemo(() => buildMonthGrid(month.year, month.month), [month]);

  const monthPrefix = `${month.year}-${String(month.month + 1).padStart(2, "0")}`;
  const countThisMonth = visibleTasks.filter((task) => task.deadline?.startsWith(monthPrefix)).length;
  const from = location.pathname + location.search;

  const resultText =
    view === "timeline"
      ? `${visibleTasks.length} task${visibleTasks.length === 1 ? "" : "s"} match the filters`
      : `${countThisMonth} deadline${countThisMonth === 1 ? "" : "s"} in ${monthLabel(month.year, month.month)}`;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="h3 mb-0">Calendar</h1>
          <p className="text-muted mb-0">
            {view === "timeline"
              ? "Timeline: where you are compared with where you should be, for each task."
              : "Month: tasks are shown on their deadline day."}
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <div className="btn-group" role="group" aria-label="Choose view">
            <button
              type="button"
              className={`btn btn-outline-secondary ${view === "month" ? "active" : ""}`}
              aria-pressed={view === "month"}
              onClick={() => setView("")}
            >
              <BsCalendar3 aria-hidden="true" /> Month
            </button>
            <button
              type="button"
              className={`btn btn-outline-secondary ${view === "timeline" ? "active" : ""}`}
              aria-pressed={view === "timeline"}
              onClick={() => setView("timeline")}
            >
              <BsBarChartSteps aria-hidden="true" /> Timeline
            </button>
          </div>
          <Link className="btn btn-primary" to="/tasks/new" state={{ from }}>
            <BsPlusLg aria-hidden="true" /> New task
          </Link>
        </div>
      </div>

      {status === "loading" && <Loading text="Loading your tasks..." />}
      {status === "error" && <ErrorMessage message={error} onRetry={reload} />}

      {status === "ready" && (
        <>
          <TaskFilters
            filters={filters}
            onFilterChange={setFilter}
            onClear={clearFilters}
            modules={modules}
            tags={tags}
            tasks={tasks}
            showDeadline={false}
            showSort={false}
            resultText={resultText}
          />

          {view === "timeline" ? (
            <TimelineView tasks={visibleTasks} from={from} />
          ) : (
            <>
              <div className="card">
                <div className="card-header bg-body d-flex flex-wrap align-items-center justify-content-between gap-2 py-3">
                  <h2 className="h5 mb-0" aria-live="polite">
                    {monthLabel(month.year, month.month)}
                  </h2>
                  <div className="btn-group" role="group" aria-label="Change month">
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setMonth(shiftMonth(month, -1))}>
                      <BsChevronLeft aria-hidden="true" /> Previous
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setMonth(currentMonth())}>
                      Today
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setMonth(shiftMonth(month, 1))}>
                      Next <BsChevronRight aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="card-body p-2 p-md-3">
                  <div className="d-none d-md-block">
                    <MonthGrid weeks={weeks} tasksByDate={tasksByDate} from={from} />
                  </div>
                  <div className="d-md-none">
                    <AgendaList weeks={weeks} tasksByDate={tasksByDate} from={from} />
                  </div>
                </div>
              </div>

              <ul className="calendar-legend list-inline small text-muted mt-3 mb-1" aria-label="Day colours">
                <li className="list-inline-item fw-semibold">Day colour:</li>
                {Object.entries(DAY_LEVEL_LABELS).map(([level, label]) => (
                  <li key={level} className="list-inline-item">
                    <span className={`legend-day day-${level}`} /> {label}
                  </li>
                ))}
              </ul>
              <ul className="calendar-legend list-inline small text-muted mb-0" aria-label="Task labels">
                <li className="list-inline-item fw-semibold">Task:</li>
                <li className="list-inline-item"><span className="legend-swatch priority-high" /> High</li>
                <li className="list-inline-item"><span className="legend-swatch priority-medium" /> Medium</li>
                <li className="list-inline-item"><span className="legend-swatch priority-low" /> Low priority</li>
                <li className="list-inline-item"><BsCircle aria-hidden="true" /> Not started</li>
                <li className="list-inline-item"><BsPlayCircleFill className="text-primary" aria-hidden="true" /> Underway</li>
                <li className="list-inline-item"><BsCheckCircleFill className="text-success" aria-hidden="true" /> Completed</li>
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
};

export default CalendarPage;
