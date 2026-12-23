
import { useEffect, useRef, useState } from "react";

function Header({ user, onLogout }) {
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setAccountOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="app-header">
      <div className="header-left">
        <h1>FleetFlow</h1>

        <button
          type="button"
          className="create-ticket-button"
        >
          <span>+</span>
          <span>Create Ticket</span>
        </button>
      </div>

      <div className="account-menu-wrapper" ref={accountRef}>
        <button
          type="button"
          className="user-account"
          aria-expanded={accountOpen}
          aria-haspopup="true"
          onClick={() => setAccountOpen((open) => !open)}
        >
          <span className="user-icon">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.5-6 8-6s8 2 8 6" />
            </svg>
          </span>

          <span>Account</span>
          <span className="account-chevron">
            {accountOpen ? "▲" : "▼"}
          </span>
        </button>

        {accountOpen && (
          <div className="account-dropdown">
            <div className="account-details">
              <strong>
                {user?.fullName || user?.employeeCode || "Employee"}
              </strong>

              <span>
                {user?.jobRole || user?.accountType || "Employee"}
              </span>

              {user?.employeeCode && (
                <span className="account-employee-code">
                  {user.employeeCode}
                </span>
              )}
            </div>

            <div className="account-divider" />

            <button
              type="button"
              className="account-logout"
              onClick={() => {
                setAccountOpen(false);
                onLogout();
              }}
            >
              <span aria-hidden="true">↪</span>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
