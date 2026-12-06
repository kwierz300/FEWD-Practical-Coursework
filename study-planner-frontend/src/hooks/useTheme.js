import { useCallback, useEffect, useState } from "react";

// Light / dark mode.
// Bootstrap 5.3 changes all its colours when <html data-bs-theme="dark">.
// The choice is saved in localStorage. With no saved choice, the
// operating system setting is used. A small script in index.html applies
// the theme before React starts, so the page does not flash white.

const STORAGE_KEY = "studyPlannerTheme";

const getInitialTheme = () => {
  const current = document.documentElement.getAttribute("data-bs-theme");
  if (current === "light" || current === "dark") return current;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const useTheme = () => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // storage may be blocked; the theme still changes for this visit
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
};
