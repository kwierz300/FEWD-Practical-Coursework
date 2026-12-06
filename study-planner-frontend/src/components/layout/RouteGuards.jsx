import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Pages that need a logged-in user.
export const ProtectedRoute = ({ children }) => {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    // Remember where the user wanted to go, to return there after login.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
};

// Login and register pages: a logged-in user goes straight to the dashboard.
export const PublicOnlyRoute = ({ children }) => {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <Navigate to="/dashboard" replace /> : children;
};
