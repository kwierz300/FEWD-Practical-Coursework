import { useMemo } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTasks } from "../context/TasksContext";
import { useToast } from "../context/ToastContext";
import TaskForm from "../components/tasks/TaskForm";
import { EmptyState, ErrorMessage, Loading } from "../components/common/StatusMessages";
import { EMPTY_TASK, taskToForm } from "../utils/taskFormValues";
import { getModules } from "../utils/taskFilters";
import { isValidISODate, todayISO } from "../utils/dates";
import { usePageTitle } from "../hooks/usePageTitle";

// One page for both "New task" (/tasks/new) and "Edit task" (/tasks/:id/edit).
const TaskFormPage = () => {
  const { id } = useParams();
  const isNew = !id;
  const { tasks, status, error, reload, addTask, editTask } = useTasks();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const modules = useMemo(() => getModules(tasks), [tasks]);
  const pageTitle = !isNew ? "Edit task" : params.get("copy") ? "Copy task" : "New task";
  usePageTitle(pageTitle);
  const backTo = location.state?.from || "/tasks";

  if (status === "loading") return <Loading />;
  if (status === "error") return <ErrorMessage message={error} onRetry={reload} />;

  const task = isNew ? null : tasks.find((t) => t._id === id);
  // "Copy" on a task card opens /tasks/new?copy=<id>
  const copySource = isNew ? tasks.find((t) => t._id === params.get("copy")) : null;

  if (!isNew && !task) {
    return (
      <EmptyState title="Task not found">
        <p>It may have been deleted.</p>
        <Link className="btn btn-primary" to="/tasks">
          Back to tasks
        </Link>
      </EmptyState>
    );
  }

  // The calendar can open this page with ?date=YYYY-MM-DD to pre-fill the deadline.
  const presetDate = params.get("date");
  const isFutureDate = (value) => isValidISODate(value) && value >= todayISO();
  let initialValues;
  if (task) {
    initialValues = taskToForm(task);
  } else if (copySource) {
    // Same details, but a fresh start: new status, no hours spent, and the
    // old deadline only if it is still in the future.
    const copy = taskToForm(copySource);
    initialValues = {
      ...copy,
      title: `${copy.title} (copy)`.slice(0, 100),
      status: "not-started",
      actualHours: "",
      deadline: isFutureDate(copy.deadline) ? copy.deadline : "",
      startDate: isFutureDate(copy.startDate) ? copy.startDate : "",
    };
  } else {
    initialValues = { ...EMPTY_TASK, deadline: isFutureDate(presetDate) ? presetDate : "" };
  }

  const handleSubmit = async (data) => {
    if (isNew) {
      await addTask(data);
      showToast(`Task "${data.title}" created.`);
    } else {
      await editTask(id, data);
      showToast("Changes saved.");
    }
    // Return to the page we came from (e.g. the task details page, keeping its own "Back" target).
    navigate(backTo, { state: location.state?.returnState });
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="h3 mb-0">{pageTitle}</h1>
          <p className="text-muted mb-0">
            Fields marked <span className="text-danger">*</span> are required.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-body p-4">
          <TaskForm
            key={id ?? `new-${params.get("copy") ?? ""}`}
            initialValues={initialValues}
            isNew={isNew}
            modules={modules}
            onSubmit={handleSubmit}
            onCancel={() => navigate(backTo, { state: location.state?.returnState })}
          />
        </div>
      </div>
    </section>
  );
};

export default TaskFormPage;
