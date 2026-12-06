import { Link } from "react-router-dom";
import { deadlineInfo, formatDate, todayISO, urgencyLevel } from "../../utils/dates";
import { dayLevel } from "../../utils/calendar";
import { StatusBadge } from "../tasks/Badges";

// Phone version of the calendar: a simple list of days that have deadlines.
const AgendaList = ({ weeks, tasksByDate, from }) => {
  const today = todayISO();
  const days = weeks.flat().filter((cell) => cell.inMonth && tasksByDate[cell.iso]?.length);

  if (days.length === 0) {
    return <p className="text-muted text-center py-4 mb-0">No deadlines this month.</p>;
  }

  return (
    <ol className="list-unstyled mb-0">
      {days.map((cell) => (
        <li key={cell.iso} className="agenda-day">
          <h2 className={`h6 mb-2 d-flex align-items-center gap-2 ${cell.iso === today ? "text-primary" : ""}`}>
            <span className={`legend-day day-${dayLevel(tasksByDate[cell.iso])}`} aria-hidden="true" />
            {formatDate(cell.iso, { year: undefined })}
            {cell.iso === today && " · Today"}
          </h2>
          <ul className="list-group mb-3">
            {tasksByDate[cell.iso].map((task) => (
              <li key={task._id} className={`list-group-item agenda-task priority-${task.priority} urgency-${urgencyLevel(task)}`}>
                <Link to={`/tasks/${task._id}`} state={{ from }} className="fw-semibold text-decoration-none">
                  {task.title}
                </Link>
                <div className="d-flex flex-wrap gap-2 align-items-center small mt-1">
                  <span className="text-muted">{task.module}</span>
                  <StatusBadge status={task.status} />
                  {task.status !== "completed" && <span className="text-muted">{deadlineInfo(task).text}</span>}
                </div>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
};

export default AgendaList;
