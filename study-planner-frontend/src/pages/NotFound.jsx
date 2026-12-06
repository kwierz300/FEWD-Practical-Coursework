// Displays a message when the requested page does not exist.

import { Link } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";

const NotFound = () => {
  usePageTitle("Page not found");
  return (
  <section className="text-center py-5">
    <h1 className="display-6">Page not found</h1>
    <p className="text-muted">The page you are looking for does not exist.</p>
    <Link className="btn btn-primary" to="/dashboard">
      Go to dashboard
    </Link>
  </section>
  );
};

export default NotFound;
