import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

// Filters are kept in the URL (e.g. /tasks?status=underway&q=react).
// Benefits: they survive a page refresh, work with the Back button,
// and the dashboard can link straight to a filtered list.

const PARAM_NAMES = {
  search: "q",
  module: "module",
  tag: "tag",
  status: "status",
  priority: "priority",
  deadline: "deadline",
  hideCompleted: "hideCompleted",
};

export const useTaskFilters = () => {
  const [params, setParams] = useSearchParams();
  const query = params.toString();

  const filters = useMemo(() => {
    const current = new URLSearchParams(query);
    return Object.fromEntries(
      Object.entries(PARAM_NAMES).map(([key, name]) => [key, current.get(name) ?? ""])
    );
  }, [query]);

  const sortBy = params.get("sort") || "deadline";
  // Which view of the page is open: Tasks uses "board", Calendar uses "timeline".
  // Empty = the default view (list / month).
  const view = params.get("view") ?? "";

  const setParam = useCallback(
    (name, value) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          if (value) next.set(name, value);
          else next.delete(name);
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const setFilter = useCallback((key, value) => setParam(PARAM_NAMES[key], value), [setParam]);
  const setSort = useCallback((value) => setParam("sort", value === "deadline" ? "" : value), [setParam]);
  const setView = useCallback((value) => setParam("view", value), [setParam]);

  const clearFilters = useCallback(() => {
    setParams(
      (previous) => {
        // Keep the sort order and the view; remove only the filters.
        const next = new URLSearchParams();
        for (const name of ["sort", "view"]) {
          if (previous.get(name)) next.set(name, previous.get(name));
        }
        return next;
      },
      { replace: true }
    );
  }, [setParams]);

  return { filters, sortBy, view, setFilter, setSort, setView, clearFilters };
};
