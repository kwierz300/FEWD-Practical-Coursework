import TaskCard from "./TaskCard";

// List view: one column on phones, two on large screens.
const TaskList = ({ tasks, onFilter }) => (
  <ul className="row g-3 list-unstyled mb-0">
    {tasks.map((task) => (
      <li className="col-12 col-lg-6" key={task._id}>
        <TaskCard task={task} onFilter={onFilter} />
      </li>
    ))}
  </ul>
);

export default TaskList;
