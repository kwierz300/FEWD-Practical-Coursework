import { Link } from "react-router-dom";
import { BsStopFill, BsStopwatch } from "react-icons/bs";
import { useTimer } from "../../context/TimerContext";
import { useNow } from "../../hooks/useNow";
import { formatDuration } from "../../utils/dates";

// Shows in the navigation bar while the study timer is running.
const TimerPill = ({ className = "" }) => {
  const { timer, stop } = useTimer();
  const now = useNow(Boolean(timer));
  if (!timer) return null;

  return (
    <div className={`timer-pill align-items-center gap-2 ${className}`} role="status">
      <BsStopwatch aria-hidden="true" />
      <Link to={`/tasks/${timer.task._id}`} className="timer-pill-title text-white text-decoration-none" title={timer.task.title}>
        {timer.task.title}
      </Link>
      <span className="fw-semibold font-monospace">{formatDuration(now - timer.startedAt)}</span>
      <button type="button" className="btn btn-sm btn-light py-0 px-2" onClick={stop} aria-label="Stop timer">
        <BsStopFill aria-hidden="true" />
      </button>
    </div>
  );
};

export default TimerPill;
