// Defines the application routes and which pages require a logged-in user.

import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/layout/Layout";
import { ProtectedRoute, PublicOnlyRoute } from "./components/layout/RouteGuards";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import TasksPage from "./pages/TasksPage";
import TaskFormPage from "./pages/TaskFormPage";
import TaskDetailPage from "./pages/TaskDetailPage";
import CalendarPage from "./pages/CalendarPage";
import NotFound from "./pages/NotFound";

const App = () => (
  <Routes>
    {/* Public pages */}
    <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
    <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />

    {/* Pages for logged-in users, inside the shared layout */}
    <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/tasks" element={<TasksPage />} />
      <Route path="/tasks/new" element={<TaskFormPage />} />
      <Route path="/tasks/:id" element={<TaskDetailPage />} />
      <Route path="/tasks/:id/edit" element={<TaskFormPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      {/* The timeline is now a view of the Calendar page; old links still work */}
      <Route path="/timeline" element={<Navigate to="/calendar?view=timeline" replace />} />
      <Route path="*" element={<NotFound />} />
    </Route>

    <Route path="/" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

export default App;
