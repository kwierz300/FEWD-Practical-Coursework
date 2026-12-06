// Displays the navigation menu, theme switch, study timer and logout button.

import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../hooks/useTheme";
import TimerPill from "./TimerPill";
import { BsBoxArrowRight, BsCalendar3, BsListCheck, BsMoonStars, BsSpeedometer2, BsSun } from "react-icons/bs";

const links = [
  { to: "/dashboard", label: "Dashboard", Icon: BsSpeedometer2 },
  { to: "/tasks", label: "Tasks", Icon: BsListCheck },
  { to: "/calendar", label: "Calendar", Icon: BsCalendar3 },
];

const NavBar = () => {
  const { username, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false); // mobile menu

  const close = () => setOpen(false);

  return (
    <nav className="navbar navbar-expand-md navbar-dark app-navbar" aria-label="Main navigation">
      <div className="container">
        <Link className="navbar-brand fw-semibold" to="/dashboard" onClick={close}>
          <span className="brand-mark" aria-hidden="true">SP</span> Study Planner
        </Link>

        {/* On phones the timer stays visible next to the menu button */}
        <TimerPill className="d-flex d-md-none ms-auto me-2" />

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="main-menu"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div id="main-menu" className={`collapse navbar-collapse ${open ? "show" : ""}`}>
          <ul className="navbar-nav me-auto">
            {links.map((link) => (
              <li className="nav-item" key={link.to}>
                <NavLink className="nav-link d-flex align-items-center gap-2" to={link.to} onClick={close}>
                  <link.Icon aria-hidden="true" /> {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-3 py-2 py-md-0">
            <TimerPill className="d-none d-md-flex" />
            <span className="navbar-text small">
              Signed in as <strong className="text-white">{username}</strong>
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? <BsSun aria-hidden="true" /> : <BsMoonStars aria-hidden="true" />}
            </button>
            <button type="button" className="btn btn-sm btn-outline-light" onClick={() => logout()}>
              <BsBoxArrowRight aria-hidden="true" /> Log out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
