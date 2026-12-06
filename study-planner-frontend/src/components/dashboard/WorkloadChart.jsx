import { HEAVY_WEEK_HOURS } from "../../utils/stats";

// Simple bar chart made with HTML and CSS (no chart library needed).
// Each bar = planned hours of unfinished tasks with a deadline in that week.
const WorkloadChart = ({ weeks }) => {
  const max = Math.max(HEAVY_WEEK_HOURS, ...weeks.map((week) => week.hours));
  const heavyWeeks = weeks.filter((week) => week.hours > HEAVY_WEEK_HOURS).length;

  return (
    <div className="card">
      <div className="card-header bg-body d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
        <div>
          <h2 className="h6 mb-0">Workload – next 6 weeks</h2>
          <div className="small text-muted">Planned hours of unfinished tasks, by deadline week</div>
        </div>
        <span className={`small fw-semibold ${heavyWeeks ? "text-warning-emphasis" : "text-success"}`}>
          {heavyWeeks
            ? `${heavyWeeks} busy week${heavyWeeks === 1 ? "" : "s"} (over ${HEAVY_WEEK_HOURS} h)`
            : "No overloaded weeks"}
        </span>
      </div>

      <div className="card-body">
        <ul className="workload-chart list-unstyled mb-0">
          {weeks.map((week) => {
            const heavy = week.hours > HEAVY_WEEK_HOURS;
            return (
              <li
                key={week.from}
                className="workload-week"
                aria-label={`${week.label}: ${week.hours} hours, ${week.count} task${week.count === 1 ? "" : "s"}`}
              >
                <span className={`workload-value ${heavy ? "text-warning-emphasis" : ""}`} aria-hidden="true">
                  {week.hours} h
                </span>
                <div className="workload-track" aria-hidden="true">
                  <div
                    className={`workload-bar ${heavy ? "is-heavy" : ""}`}
                    style={{ height: `${(week.hours / max) * 100}%` }}
                  />
                </div>
                <span className="workload-label" aria-hidden="true">
                  {week.label}
                </span>
                <span className="small text-muted" aria-hidden="true">
                  {week.count} task{week.count === 1 ? "" : "s"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default WorkloadChart;
