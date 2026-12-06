import { Outlet } from "react-router-dom";
import NavBar from "./NavBar";
import { TasksProvider } from "../../context/TasksContext";
import { TimerProvider } from "../../context/TimerContext";

// Shared frame for every page after login.
// TasksProvider sits here, so tasks are only loaded for logged-in users.
const Layout = () => (
  <TasksProvider>
    <TimerProvider>
    <a className="visually-hidden-focusable skip-link" href="#main">
      Skip to main content
    </a>
    <NavBar />
    <main id="main" className="container py-4 flex-grow-1">
      <Outlet />
    </main>
    <footer className="app-footer text-center small py-3">
      Student Study Planner · Front-End Web Development
    </footer>
    </TimerProvider>
  </TasksProvider>
);

export default Layout;
