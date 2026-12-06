import { BsPlayFill, BsStopFill } from "react-icons/bs";
import { useTimer } from "../../context/TimerContext";
import { useNow } from "../../hooks/useNow";
import { formatDuration } from "../../utils/dates";

// Start / Stop button for the study timer. Shows the running time.
const TimerButton = ({ task, compact = false }) => {
  const { timer, start, stop } = useTimer();
  const running = timer?.taskId === task._id;
  const now = useNow(running);

  if (task.status === "completed" && !running) return null;

  return running ? (
    <button
      type="button"
      className="btn btn-sm btn-danger timer-running"
      onClick={stop}
      aria-label={`Stop timer for ${task.title}`}
    >
      <BsStopFill aria-hidden="true" /> {formatDuration(now - timer.startedAt)}
    </button>
  ) : (
    <button
      type="button"
      className="btn btn-sm btn-outline-success"
      onClick={() => start(task)}
      aria-label={`Start timer for ${task.title}`}
      title="Start the study timer"
    >
      <BsPlayFill aria-hidden="true" />
      {!compact && <span className="d-none d-sm-inline"> Start</span>}
    </button>
  );
};

export default TimerButton;
