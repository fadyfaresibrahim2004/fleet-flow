
import { useState } from "react";
import "./App.css";

import Dashboard from "./components/Dashboard/Dashboard.jsx";
import Sidebar from "./components/Sidebar/Sidebar.jsx";
import Header from "./components/Header/Header.jsx";

import Tickets from "./components/Tickets/tickets.jsx";
import Vehicles from "./components/Vehicles/Vehicles.jsx";
import Inventory from "./components/Inventory/inventory.jsx";
import Drivers from "./components/Drivers/Drivers.jsx";
import Stakeholders from "./components/Stakeholders/Stakeholders.jsx";
import Accounts from "./components/Accounts/Accounts.jsx";
import Operations from "./components/Operations/Operations.jsx";

const API_URL = "http://localhost:5151/api/Auth";

function App() {
  const [employeeCode, setEmployeeCode] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("fleetflow_user")) || null;
    } catch {
      sessionStorage.removeItem("fleetflow_user");
      sessionStorage.removeItem("fleetflow_token");
      return null;
    }
  });

  const [currentPage, setCurrentPage] = useState("dashboard");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          employeeCode: employeeCode.trim().toUpperCase(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Login failed. Check your employee code and password."
        );
      }

      if (!data.token || !data.user) {
        throw new Error("The server returned an invalid login response.");
      }

      sessionStorage.setItem("fleetflow_token", data.token);
      sessionStorage.setItem("fleetflow_user", JSON.stringify(data.user));

      setUser(data.user);
      setCurrentPage("dashboard");
      setPassword("");
      setError("");
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to the server. Make sure the API is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("fleetflow_token");
    sessionStorage.removeItem("fleetflow_user");

    setUser(null);
    setEmployeeCode("");
    setPassword("");
    setError("");
    setShowPassword(false);
    setCurrentPage("dashboard");
  }

  if (user) {
    const pages = {
      dashboard: <Dashboard />,
      tickets: <Tickets />,
      operations: <Operations />,
      vehicles: <Vehicles />,
      inventory: <Inventory />,
      drivers: <Drivers />,
      stakeholders: <Stakeholders />,
      accounts: <Accounts />,
    };

    return (
      <div className="app-shell">
        <Sidebar
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          user={user}
        />

        <div className="app-main">
          <Header user={user} onLogout={handleLogout} />

          <main className="app-content">
            {pages[currentPage] || <Dashboard />}
          </main>
        </div>
      </div>
    );
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <div className="brand-logo">F</div>

          <div>
            <h1>FleetFlow</h1>
            <p>OPERATIONS PLATFORM</p>
          </div>
        </div>

        <div className="login-heading">
          <span className="login-eyebrow">SECURE ACCESS</span>
          <h2>Welcome back</h2>
          <p>Sign in to access your workspace.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="employeeCode">Employee code</label>

            <input
              id="employeeCode"
              type="text"
              placeholder="FF-EMP-000001"
              value={employeeCode}
              onChange={(event) => setEmployeeCode(event.target.value)}
              autoComplete="username"
              maxLength={20}
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">Password</label>

            <div className="password-field">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <div className="login-security">
          <span className="security-indicator" />
          Authorized personnel only
        </div>

        <footer className="login-footer">
          FLEETFLOW ERP · 2026
        </footer>
      </section>
    </main>
  );
}

export default App;
