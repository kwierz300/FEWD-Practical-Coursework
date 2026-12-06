// Displays the task list or board and handles searching, filtering and sorting.

import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/TasksContext";
import { useTaskFilters } from "../hooks/useTaskFilters";
import { filterTasks, getModules, getTags, sortTasks } from "../utils/taskFilters";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskList from "../components/tasks/TaskList";
import TaskBoard from "../components/tasks/TaskBoard";
import { EmptyState, ErrorMessage, Loading } from "../components/common/StatusMessages";
import { usePageTitle } from "../hooks/usePageTitle";
import { BsKanban, BsListUl, BsPlusLg } from "react-icons/bs";

const TasksPage = () => {
  usePageTitle("Tasks");
  const { tasks, status, error, reload } = useTasks();
  const { filters, sortBy, view: viewParam, setFilter, setSort, setView, clearFilters } = useTaskFilters();
  const view = viewParam === "board" ? "board" : "list";

  const modules = useMemo(() => getModules(tasks), [tasks]);
  const tags = useMemo(() => getTags(tasks), [tasks]);
  // Derive the displayed tasks from shared state; filtering and sorting leave the original list unchanged.
  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, filters), sortBy),
    [tasks, filters, sortBy]
  );

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="h3 mb-0">Tasks</h1>
          <p className="text-muted mb-0">Search, filter and update your study tasks. Switch to Board to drag tasks between statuses.</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <div className="btn-group" role="group" aria-label="Choose view">
            <button
              type="button"
              className={`btn btn-outline-secondary ${view === "list" ? "active" : ""}`}
              aria-pressed={view === "list"}
              onClick={() => setView("")}
            >
              <BsListUl aria-hidden="true" /> List
            </button>
            <button
              type="button"
              className={`btn btn-outline-secondary ${view === "board" ? "active" : ""}`}
              aria-pressed={view === "board"}
              onClick={() => setView("board")}
            >
              <BsKanban aria-hidden="true" /> Board
            </button>
          </div>
          <Link className="btn btn-primary" to="/tasks/new">
            <BsPlusLg aria-hidden="true" /> New task
          </Link>
        </div>
      </div>

      {status === "loading" && <Loading text="Loading your tasks..." />}
      {status === "error" && <ErrorMessage message={error} onRetry={reload} />}

      {status === "ready" && tasks.length === 0 && (
        <EmptyState title="You have no tasks yet">
          <p>Create your first study task to start planning.</p>
          <Link className="btn btn-primary" to="/tasks/new">
            Create a task
          </Link>
        </EmptyState>
      )}

      {status === "ready" && tasks.length > 0 && (
        <>
          <TaskFilters
            filters={filters}
            onFilterChange={setFilter}
            onClear={clearFilters}
            modules={modules}
            tags={tags}
            tasks={tasks}
            sortBy={sortBy}
            onSortChange={setSort}
            resultText={`Showing ${visibleTasks.length} of ${tasks.length} tasks`}
          />

          {visibleTasks.length > 0 ? (
            view === "board" ? (
              <TaskBoard tasks={visibleTasks} onFilter={setFilter} />
            ) : (
              <TaskList tasks={visibleTasks} onFilter={setFilter} />
            )
          ) : (
            <EmptyState title="No tasks match your search">
              <p>Try other words or remove some filters.</p>
              <button type="button" className="btn btn-outline-primary" onClick={clearFilters}>
                Clear filters
              </button>
            </EmptyState>
          )}
        </>
      )}
    </section>
  );
};

export default TasksPage;
