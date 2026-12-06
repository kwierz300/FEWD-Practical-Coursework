import { Link } from "react-router-dom";
import { BsDiamondFill } from "react-icons/bs";
import { formatDate, todayISO } from "../../utils/dates";
import {
  actualProgress,
  barPosition,
  dayPosition,
  expectedProgress,
  fillPercent,
  scheduleStatus,
  SCHEDULE_LABELS,
  shiftDays,
  taskStart,
} from "../../utils/schedule";

const STATUS_BADGE = { done: "success", upcoming: "secondary", "on-track": "primary", behind: "danger" };

// Gantt-style timeline made with CSS (no chart library).
// Bar = start date -> deadline. Filled part = where you are.
// Red line = today, i.e. where you should be. Diamond = deadline (milestone).
const TimelineChart = ({ groups, period, weeks, from }) => {
  const today = todayISO();
  const todayLeft = dayPosition(today, period);
  const weekStarts = Array.from({ length: weeks }, (_, i) => shiftDays(period.from, i * 7));

  const TodayLine = () =>
    todayLeft === null ? null : <span className="timeline-today" style={{ left: `${todayLeft}%` }} aria-hidden="true" />;

  return (
    <div className="timeline-scroll">
      <div className="timeline" style={{ "--weeks": weeks }}>
        <div className="timeline-row timeline-header" aria-hidden="true">
          <div className="timeline-label small text-muted">Task</div>
          <div className="timeline-track">
            {weekStarts.map((monday, i) => (
              <span key={monday} className="timeline-week" style={{ left: `${(i / weeks) * 100}%` }}>
                {formatDate(monday, { weekday: undefined, year: undefined })}
              </span>
            ))}
            {todayLeft !== null && (
              <span className="timeline-today-label" style={{ left: `${todayLeft}%` }}>
                Today
              </span>
            )}
          </div>
        </div>

        {groups.map((group) => (
          <section key={group.module} aria-label={`${group.module} tasks`}>
            <div className="timeline-row timeline-group">
              <div className="timeline-label fw-semibold">{group.module}</div>
              <div className="timeline-track">
                <TodayLine />
              </div>
            </div>

            {group.tasks.map((task) => {
              const position = barPosition(task, period);
              const status = scheduleStatus(task, today);
              const progress = actualProgress(task);
              const expected = expectedProgress(task, today);
              const description = `${task.title}: ${formatDate(taskStart(task))} to ${formatDate(task.deadline)}. ${Math.round(progress * 100)}% done${
                status === "on-track" || status === "behind" ? `, should be about ${Math.round(expected * 100)}%` : ""
              }. ${SCHEDULE_LABELS[status]}.`;

              return (
                <div className="timeline-row" key={task._id}>
                  <div className="timeline-label">
                    <Link to={`/tasks/${task._id}`} state={{ from }} className="text-decoration-none small fw-semibold d-block text-truncate" title={task.title}>
                      {task.title}
                    </Link>
                    <span className={`badge rounded-pill text-bg-${STATUS_BADGE[status]} timeline-badge`}>
                      {SCHEDULE_LABELS[status]}
                    </span>
                  </div>
                  <div className="timeline-track">
                    <TodayLine />
                    {position && (
                      <Link
                        to={`/tasks/${task._id}`}
                        state={{ from }}
                        className={`timeline-bar is-${status} ${position.startsBefore ? "starts-before" : ""}`}
                        style={{ left: `${position.left}%`, width: `${position.width}%` }}
                        aria-label={description}
                        title={description}
                      >
                        <span className="timeline-fill" style={{ width: `${fillPercent(position, progress)}%` }} />
                        {/* the % label is hidden on very short bars, where it would not fit */}
                        {position.width > 5 && <span className="timeline-percent">{Math.round(progress * 100)}%</span>}
                        {!position.endsAfter && (
                          <span className="timeline-milestone" aria-hidden="true">
                            <BsDiamondFill />
                          </span>
                        )}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
};

export default TimelineChart;
