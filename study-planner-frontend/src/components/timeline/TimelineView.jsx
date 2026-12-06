import { useMemo, useState } from "react";
import { BsChevronLeft, BsChevronRight, BsDiamondFill } from "react-icons/bs";
import { formatDate, todayISO } from "../../utils/dates";
import {
  barPosition,
  getScheduleSummary,
  mondayOf,
  SCHEDULE_LABELS,
  shiftDays,
  taskStart,
  timelineWindow,
} from "../../utils/schedule";
import TimelineChart from "./TimelineChart";
import { EmptyState } from "../common/StatusMessages";

const WEEKS = 8;
// The default view starts two weeks before the current week.
const defaultStart = () => shiftDays(mondayOf(todayISO()), -14);

// Timeline tab of the Calendar page: "where you are" vs "where you should be".
// Receives the tasks that already passed the filters.
const TimelineView = ({ tasks, from }) => {
  const [start, setStart] = useState(defaultStart);
  const period = useMemo(() => timelineWindow(start, WEEKS), [start]);
  const withDeadline = useMemo(() => tasks.filter((t) => t.deadline), [tasks]);
  const inPeriod = useMemo(() => withDeadline.filter((task) => barPosition(task, period)), [withDeadline, period]);
  const summary = useMemo(() => getScheduleSummary(withDeadline), [withDeadline]);

  // Group by module (course), each group sorted by start date.
  const groups = useMemo(() => {
    const map = new Map();
    [...inPeriod]
      .sort((a, b) => taskStart(a).localeCompare(taskStart(b)) || a.deadline.localeCompare(b.deadline))
      .forEach((task) => {
        if (!map.has(task.module)) map.set(task.module, []);
        map.get(task.module).push(task);
      });
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([module, list]) => ({ module, tasks: list }));
  }, [inPeriod]);

  const hidden = withDeadline.length - inPeriod.length;

  return (
    <>
      <ul className="list-inline mb-3" aria-label="Schedule summary">
        {["behind", "on-track", "upcoming", "done"].map((key) => (
          <li key={key} className="list-inline-item mb-1">
            <span className={`schedule-chip is-${key}`}>
              <strong>{summary[key]}</strong> {SCHEDULE_LABELS[key].toLowerCase()}
            </span>
          </li>
        ))}
      </ul>

      <div className="card">
        <div className="card-header bg-body d-flex flex-wrap align-items-center justify-content-between gap-2 py-3">
          <div>
            <h2 className="h5 mb-0" aria-live="polite">
              8 weeks from {formatDate(period.from, { weekday: undefined })}
            </h2>
            <div className="small text-muted">
              {inPeriod.length} task{inPeriod.length === 1 ? "" : "s"} in this period
              {hidden > 0 && ` (${hidden} outside it)`}
            </div>
          </div>
          <div className="btn-group" role="group" aria-label="Change period">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setStart(shiftDays(start, -28))}>
              <BsChevronLeft aria-hidden="true" /> 4 weeks
            </button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setStart(defaultStart())}>
              Today
            </button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setStart(shiftDays(start, 28))}>
              4 weeks <BsChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="card-body p-2 p-md-3">
          {groups.length ? (
            <TimelineChart groups={groups} period={period} weeks={WEEKS} from={from} />
          ) : (
            <EmptyState title="No tasks in this period">
              <p className="mb-0">Use the arrows to see other weeks, or change the filters.</p>
            </EmptyState>
          )}
        </div>
      </div>

      <ul className="list-inline small text-muted mt-3 mb-0 timeline-legend">
        <li className="list-inline-item"><span className="legend-bar" /> Bar = start date → deadline</li>
        <li className="list-inline-item"><span className="legend-bar is-filled" /> Filled part = where you are (hours spent ÷ planned hours)</li>
        <li className="list-inline-item"><span className="legend-today" /> Red line = today, where you should be</li>
        <li className="list-inline-item"><BsDiamondFill aria-hidden="true" /> Deadline (milestone)</li>
      </ul>
    </>
  );
};

export default TimelineView;
