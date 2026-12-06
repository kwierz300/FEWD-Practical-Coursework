// Displays reusable badges for task status and priority.

import { findOption, PRIORITY_OPTIONS, STATUS_OPTIONS } from "../../utils/taskOptions";

export const StatusBadge = ({ status }) => {
  const option = findOption(STATUS_OPTIONS, status);
  return <span className={`badge rounded-pill text-bg-${option.tone}`}>{option.label}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const option = findOption(PRIORITY_OPTIONS, priority);
  return (
    <span className={`badge rounded-pill border priority-badge priority-badge-${priority}`}>
      {option.label} priority
    </span>
  );
};
