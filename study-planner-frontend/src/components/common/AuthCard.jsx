import { BsCalendar3, BsGraphUp, BsKanban, BsShieldLock } from "react-icons/bs";

// Login and register layout.
// Large screens: short introduction on the left, form on the right.
// Phones: only the form card.

const FEATURES = [
  { Icon: BsCalendar3, text: "See every deadline in a list or a month calendar" },
  { Icon: BsKanban, text: "Move tasks from Not started to Completed on a board" },
  { Icon: BsGraphUp, text: "Spot busy weeks early with the workload chart" },
  { Icon: BsShieldLock, text: "Your tasks are private to your account" },
];

const AuthCard = ({ title, subtitle, children, footer }) => (
  <main id="main" className="auth-page d-flex align-items-center px-3 py-5">
    <div className="container">
      <div className="row align-items-center justify-content-center g-5">
        <div className="col-lg-6 d-none d-lg-block text-white">
          <div className="d-flex align-items-center gap-3 mb-4">
            <span className="brand-mark brand-mark-lg" aria-hidden="true">SP</span>
            <span className="fs-3 fw-semibold">Study Planner</span>
          </div>
          <p className="display-6 fw-semibold mb-4">Plan your study. Meet every deadline.</p>
          <ul className="list-unstyled auth-features mb-0">
            {FEATURES.map(({ Icon, text }) => (
              <li key={text} className="d-flex align-items-center gap-3 mb-3">
                <span className="auth-feature-icon" aria-hidden="true">
                  <Icon />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-12 col-sm-10 col-md-8 col-lg-5 col-xl-4">
          <div className="card auth-card shadow w-100 mx-auto">
            <div className="card-body p-4 p-sm-5">
              <div className="text-center mb-4">
                <span className="brand-mark brand-mark-lg d-lg-none" aria-hidden="true">SP</span>
                <h1 className="h3 mt-3 mt-lg-0 mb-1">{title}</h1>
                {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
              </div>
              {children}
            </div>
            {footer && <div className="card-footer bg-transparent text-center py-3">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  </main>
);

export default AuthCard;
