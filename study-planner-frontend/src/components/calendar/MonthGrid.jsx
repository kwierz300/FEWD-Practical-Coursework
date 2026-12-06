// Displays the monthly calendar with tasks grouped by their deadlines.

import { useState } from "react";
import { Link } from "react-router-dom";
import { BsCheckCircleFill, BsCircle, BsPlayCircleFill } from "react-icons/bs";
import { DAY_LEVEL_LABELS, dayLevel, WEEKDAYS } from "../../utils/calendar";
import { formatDate, todayISO } from "../../utils/dates";
import { findOption, PRIORITY_OPTIONS, STATUS_OPTIONS } from "../../utils/taskOptions";

// How many tasks a day shows before "+N more".
const MAX_VISIBLE = 3;

const STATUS_ICON = {
  "not-started": BsCircle,
  underway: BsPlayCircleFill,
  completed: BsCheckCircleFill,
};

// Open tasks first (high priority on top), completed tasks last.
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const byImportance = (a, b) =>
  (a.status === "completed") - (b.status === "completed") || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];

// One task inside a calendar day: priority bar, status icon and title.
const CalendarTask = ({ task, from }) => {
  const Icon = STATUS_ICON[task.status] ?? BsCircle;
  const status = findOption(STATUS_OPTIONS, task.status).label;
  const priority = findOption(PRIORITY_OPTIONS, task.priority).label;
  return (
    <Link
      to={`/tasks/${task._id}`}
      state={{ from }}
      className={`calendar-task priority-${task.priority} status-${task.status}`}
      title={`${task.title}\n${task.module} · ${priority} priority · ${status}`}
      aria-label={`${task.title}, ${task.module}, ${priority} priority, ${status}`}
    >
      <Icon className="calendar-task-icon" aria-hidden="true" />
      <span className="calendar-task-title">{task.title}</span>
    </Link>
  );
};

// Month view for tablets and desktops: one cell per day, tasks on their deadline day.
const MonthGrid = ({ weeks, tasksByDate, from }) => {
  const today = todayISO();
  const [expanded, setExpanded] = useState(() => new Set()); // days opened with "+N more"
  const expand = (iso) => setExpanded((current) => new Set(current).add(iso));

  return (
    <div className="calendar-grid" role="grid" aria-label="Month calendar">
      <div className="calendar-row" role="row">
        {WEEKDAYS.map((day) => (
          <div key={day} className="calendar-weekday" role="columnheader">
            {day}
          </div>
        ))}
      </div>

      {weeks.map((week) => (
        <div className="calendar-row" role="row" key={week[0].iso}>
          {week.map((cell) => {
            const tasks = [...(tasksByDate[cell.iso] ?? [])].sort(byImportance);
            const visible = expanded.has(cell.iso) ? tasks : tasks.slice(0, MAX_VISIBLE);
            const hidden = tasks.length - visible.length;
            const level = dayLevel(tasks);
            const classes = [
              "calendar-day",
              level ? `day-${level}` : "",
              cell.inMonth ? "" : "is-outside",
              cell.iso === today ? "is-today" : "",
              cell.iso < today ? "is-past" : "",
            ].join(" ");

            return (
              <div
                key={cell.iso}
                className={classes}
                role="gridcell"
                aria-label={`${formatDate(cell.iso)}${level ? `, ${DAY_LEVEL_LABELS[level].toLowerCase()}` : ""}`}
              >
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="day-number" aria-hidden="true">
                    {cell.day}
                  </span>
                  {cell.iso >= today && (
                    <Link
                      to={`/tasks/new?date=${cell.iso}`}
                      state={{ from }}
                      className="calendar-add"
                      aria-label={`Add a task due ${formatDate(cell.iso)}`}
                      title="Add task"
                    >
                      +
                    </Link>
                  )}
                </div>
                <ul className="list-unstyled mb-0 d-grid gap-1 calendar-day-tasks">
                  {visible.map((task) => (
                    <li key={task._id}>
                      <CalendarTask task={task} from={from} />
                    </li>
                  ))}
                </ul>
                {hidden > 0 && (
                  <button type="button" className="calendar-more" onClick={() => expand(cell.iso)}>
                    +{hidden} more
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default MonthGrid;
