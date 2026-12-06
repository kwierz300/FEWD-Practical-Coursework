import { useEffect, useMemo, useRef, useState } from "react";
import { BsSearch, BsSliders, BsSortDown, BsXLg } from "react-icons/bs";
import {
  DEADLINE_OPTIONS,
  findOption,
  PRIORITY_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from "../../utils/taskOptions";
import { filterTasks } from "../../utils/taskFilters";

// Search and filter bar (Tasks and Calendar pages).
// - search box with a clear button and the "/" keyboard shortcut
// - status as a segmented control with counts
// - other filters in a panel that opens with the "Filters" button
// - active filters shown as chips that can be removed with one click
// The parent page owns the values ("lifting state up", as in the labs).

const PANEL_FILTERS = ["module", "tag", "priority", "deadline"];

const chipLabel = (key, value) => {
  if (key === "module") return `Module: ${value}`;
  if (key === "tag") return `#${value}`;
  if (key === "priority") return `Priority: ${findOption(PRIORITY_OPTIONS, value).label}`;
  return findOption(DEADLINE_OPTIONS, value).label;
};

const PanelSelect = ({ id, label, value, onChange, allLabel, options }) => (
  <div className="col-6 col-md-3">
    <label htmlFor={id} className="form-label small text-muted mb-1">
      {label}
    </label>
    <select id={id} className="form-select form-select-sm" value={value} onChange={(e) => onChange(e.target.value)}>
      {allLabel && <option value="">{allLabel}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

const TaskFilters = ({
  filters,
  onFilterChange,
  onClear,
  modules,
  tags = [],
  tasks = [],
  sortBy,
  onSortChange,
  resultText,
  showDeadline = true,
  showSort = true,
}) => {
  const [open, setOpen] = useState(false);
  const searchRef = useRef(null);

  // Press "/" anywhere on the page to jump to the search box.
  useEffect(() => {
    const onKey = (event) => {
      const tag = event.target.tagName;
      if (event.key !== "/" || event.ctrlKey || event.metaKey || ["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const panelKeys = showDeadline ? PANEL_FILTERS : PANEL_FILTERS.filter((key) => key !== "deadline");
  const activeChips = panelKeys.filter((key) => filters[key]);
  const anyActive = activeChips.length > 0 || filters.search || filters.status || filters.hideCompleted;

  // Number of tasks per status, using all the other filters.
  const counts = useMemo(() => {
    const base = filterTasks(tasks, { ...filters, status: "" });
    const result = { "": base.length };
    STATUS_OPTIONS.forEach((option) => {
      result[option.value] = base.filter((task) => task.status === option.value).length;
    });
    return result;
  }, [tasks, filters]);

  const statusButtons = [{ value: "", label: "All" }, ...STATUS_OPTIONS];
  const toOptions = (list, prefix = "") => list.map((item) => ({ value: item, label: prefix + item }));

  return (
    <section className="card filter-bar mb-3" aria-label="Search and filters">
      <div className="card-body">
        {/* Row 1: search, Filters button, sort */}
        <form className="d-flex flex-wrap gap-2" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="search-box flex-grow-1">
            <BsSearch className="search-icon" aria-hidden="true" />
            <input
              id="task-search"
              ref={searchRef}
              type="search"
              className="form-control"
              placeholder="Search title, description, module or tag…"
              aria-label="Search tasks"
              value={filters.search}
              onChange={(e) => onFilterChange("search", e.target.value)}
            />
            {filters.search ? (
              <button type="button" className="search-clear" aria-label="Clear search" onClick={() => onFilterChange("search", "")}>
                <BsXLg aria-hidden="true" />
              </button>
            ) : (
              <kbd className="search-kbd d-none d-md-inline" title="Press / to search">/</kbd>
            )}
          </div>

          <button
            type="button"
            className={`btn btn-outline-secondary filter-toggle ${open ? "active" : ""}`}
            aria-expanded={open}
            aria-controls="filter-panel"
            onClick={() => setOpen((value) => !value)}
          >
            <BsSliders aria-hidden="true" /> Filters
            {activeChips.length > 0 && <span className="badge rounded-pill text-bg-primary ms-2">{activeChips.length}</span>}
          </button>

          {showSort && (
            <div className="input-group sort-group">
              <label className="input-group-text" htmlFor="task-sort" title="Sort by">
                <BsSortDown aria-hidden="true" />
                <span className="visually-hidden">Sort by</span>
              </label>
              <select id="task-sort" className="form-select" value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </form>

        {/* Panel with the other filters (hidden until "Filters" is clicked) */}
        <div id="filter-panel" className="filter-panel" hidden={!open}>
          <div className="row g-2">
          <PanelSelect id="filter-module" label="Module" value={filters.module} onChange={(v) => onFilterChange("module", v)} allLabel="All modules" options={toOptions(modules)} />
          <PanelSelect id="filter-tag" label="Tag" value={filters.tag} onChange={(v) => onFilterChange("tag", v)} allLabel="All tags" options={toOptions(tags, "#")} />
          <PanelSelect id="filter-priority" label="Priority" value={filters.priority} onChange={(v) => onFilterChange("priority", v)} allLabel="Any priority" options={PRIORITY_OPTIONS} />
          {showDeadline && (
            <PanelSelect id="filter-deadline" label="Deadline" value={filters.deadline} onChange={(v) => onFilterChange("deadline", v)} options={DEADLINE_OPTIONS} />
          )}
          </div>
        </div>

        {/* Row 2: status, hide completed, number of results */}
        <div className="d-flex flex-wrap align-items-center gap-3 mt-3">
          <div className="status-segment" role="group" aria-label="Filter by status">
            {statusButtons.map((option) => {
              const active = filters.status === option.value;
              return (
                <button
                  key={option.value || "all"}
                  type="button"
                  className={active ? "active" : ""}
                  aria-pressed={active}
                  onClick={() => onFilterChange("status", option.value)}
                >
                  {option.label}
                  <span className="segment-count">{counts[option.value] ?? 0}</span>
                </button>
              );
            })}
          </div>

          <div className="form-check form-switch mb-0">
            <input
              id="hide-completed"
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={Boolean(filters.hideCompleted)}
              onChange={(e) => onFilterChange("hideCompleted", e.target.checked ? "1" : "")}
            />
            <label className="form-check-label small" htmlFor="hide-completed">
              Hide completed
            </label>
          </div>

          <span className="ms-auto small text-muted" aria-live="polite">
            {resultText}
          </span>
        </div>

        {/* Active filters as removable chips */}
        {anyActive && (
          <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
            {activeChips.map((key) => (
              <span key={key} className="filter-chip">
                {chipLabel(key, filters[key])}
                <button type="button" aria-label={`Remove filter ${chipLabel(key, filters[key])}`} onClick={() => onFilterChange(key, "")}>
                  <BsXLg aria-hidden="true" />
                </button>
              </span>
            ))}
            <button type="button" className="btn btn-link btn-sm p-0 ms-1" onClick={onClear}>
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default TaskFilters;
