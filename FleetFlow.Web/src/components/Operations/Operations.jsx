
import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost:5151/api/Operations";

const STATUS_MAP = {
  0: "Ready",
  1: "In Progress",
  2: "Completed",
  3: "Returned",
  Ready: "Ready",
  InProgress: "In Progress",
  Completed: "Completed",
  Returned: "Returned",
};

function getStatus(status) {
  return STATUS_MAP[status] ?? "Unknown";
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
}

function getErrorMessage(data, fallback) {
  return (
    data?.message ||
    data?.title ||
    data?.detail ||
    data?.errors?.Status?.[0] ||
    fallback
  );
}

function Operations() {
  const [operations, setOperations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyOperationId, setBusyOperationId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const getToken = () => sessionStorage.getItem("fleetflow_token");

  const loadOperations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Failed to load operations.")
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("The API response was not a list of operations.");
      }

      setOperations(data);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to the API. Check that FleetFlow.API is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOperations();
  }, [loadOperations]);

  async function updateOperation(operation, action) {
    const operationId = operation.id ?? operation.Id;

    if (!operationId) {
      setError("This operation has no valid ID.");
      return;
    }

    const actionConfig = {
      start: {
        path: "start",
        successMessage: "Operation started successfully.",
        fallbackMessage: "Failed to start the operation.",
      },
      complete: {
        path: "complete",
        successMessage: "Operation completed successfully.",
        fallbackMessage: "Failed to complete the operation.",
      },
      return: {
        path: "return",
        successMessage: "Operation returned successfully.",
        fallbackMessage: "Failed to return the operation.",
      },
    };

    const config = actionConfig[action];

    if (!config) return;

    setBusyOperationId(operationId);
    setError("");
    setNotice("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/${operationId}/${config.path}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, config.fallbackMessage)
        );
      }

      setNotice(config.successMessage);
      await loadOperations();
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to the API. Check your server connection."
          : err.message
      );
    } finally {
      setBusyOperationId(null);
    }
  }

  const filteredOperations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return operations.filter((operation) => {
      const status = getStatus(
        operation.status ?? operation.Status
      );

      const ticketId = operation.ticketId ?? operation.TicketId;
      const destination =
        operation.destination ?? operation.Destination ?? "";
      const vehicle =
        operation.vehiclePlateNumber ??
        operation.VehiclePlateNumber ??
        "";
      const driver =
        operation.driverName ?? operation.DriverName ?? "";
      const shipmentType =
        operation.shipmentType ?? operation.ShipmentType ?? "";

      const matchesSearch = [
        ticketId,
        destination,
        vehicle,
        driver,
        shipmentType,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "All" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [operations, search, statusFilter]);

  const counts = useMemo(
    () =>
      operations.reduce(
        (result, operation) => {
          const status = getStatus(
            operation.status ?? operation.Status
          );

          if (status === "Ready") result.ready += 1;
          if (status === "In Progress") result.inProgress += 1;
          if (status === "Completed") result.completed += 1;
          if (status === "Returned") result.returned += 1;

          return result;
        },
        { ready: 0, inProgress: 0, completed: 0, returned: 0 }
      ),
    [operations]
  );

  return (
    <section className="operations-page">
      <header className="operations-header">
        <div className="operations-title-group">
          <span className="operations-eyebrow">FLEET MANAGEMENT</span>
          <h1>Operations</h1>
          <p>Monitor and manage approved transport operations.</p>
        </div>

        <button
          type="button"
          className="operations-refresh"
          onClick={loadOperations}
          disabled={loading || busyOperationId !== null}
        >
          <span aria-hidden="true">↻</span>
          Refresh
        </button>
      </header>

      {error && (
        <div
          className="operations-alert operations-alert-error"
          role="alert"
        >
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div
          className="operations-alert operations-alert-success"
          role="status"
        >
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")}>
            Dismiss
          </button>
        </div>
      )}

      <div className="operations-stats">
        <article className="operations-stat operations-stat-total">
          <span className="operations-stat-label">Total operations</span>
          <strong>{operations.length}</strong>
          <span className="operations-stat-description">
            All recorded operations
          </span>
        </article>

        <article className="operations-stat operations-stat-ready">
          <span className="operations-stat-label">Ready</span>
          <strong>{counts.ready}</strong>
          <span className="operations-stat-description">
            Waiting to start
          </span>
        </article>

        <article className="operations-stat operations-stat-progress">
          <span className="operations-stat-label">In progress</span>
          <strong>{counts.inProgress}</strong>
          <span className="operations-stat-description">
            Currently underway
          </span>
        </article>

        <article className="operations-stat operations-stat-completed">
          <span className="operations-stat-label">Completed</span>
          <strong>{counts.completed}</strong>
          <span className="operations-stat-description">
            Finished operations
          </span>
        </article>
      </div>

      <section className="operations-panel">
        <div className="operations-panel-heading">
          <div>
            <h2>Operation records</h2>
            <p>Review details and update operation progress.</p>
          </div>

          <span className="operations-record-count">
            {filteredOperations.length} records
          </span>
        </div>

        <div className="operations-filters">
          <label className="operations-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search ticket, destination, vehicle..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search operations"
            />
          </label>

          <select
            className="operations-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter operations by status"
          >
            <option value="All">All statuses</option>
            <option value="Ready">Ready</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

        {loading ? (
          <div className="operations-state">
            <span className="operations-spinner" />
            <p>Loading operations...</p>
          </div>
        ) : filteredOperations.length === 0 ? (
          <div className="operations-state">
            <div className="operations-empty-icon" aria-hidden="true">
              ▤
            </div>
            <h3>
              {operations.length === 0
                ? "No operations found"
                : "No matching operations"}
            </h3>
            <p>
              {operations.length === 0
                ? "Operations will appear here after a ticket is accepted."
                : "Try changing your search or status filter."}
            </p>

            {operations.length === 0 && (
              <button
                type="button"
                className="operations-secondary-button"
                onClick={loadOperations}
              >
                Try again
              </button>
            )}
          </div>
        ) : (
          <div className="operations-table-wrapper">
            <table className="operations-table">
              <thead>
                <tr>
                  <th>Operation</th>
                  <th>Shipment</th>
                  <th>Vehicle</th>
                  <th>Driver</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOperations.map((operation) => {
                  const id = operation.id ?? operation.Id;
                  const ticketId =
                    operation.ticketId ?? operation.TicketId;
                  const status = getStatus(
                    operation.status ?? operation.Status
                  );

                  const destination =
                    operation.destination ??
                    operation.Destination ??
                    "—";

                  const shipmentType =
                    operation.shipmentType ??
                    operation.ShipmentType ??
                    "Shipment";

                  const vehiclePlate =
                    operation.vehiclePlateNumber ??
                    operation.VehiclePlateNumber ??
                    `Vehicle #${operation.vehicleId ?? operation.VehicleId ?? "—"}`;

                  const vehicleModel =
                    operation.vehicleModel ??
                    operation.VehicleModel ??
                    "";

                  const driverName =
                    operation.driverName ??
                    operation.DriverName ??
                    `Driver #${operation.driverId ?? operation.DriverId ?? "—"}`;

                  const createdAt =
                    operation.createdAt ?? operation.CreatedAt;

                  const isBusy = busyOperationId === id;

                  return (
                    <tr key={id}>
                      <td>
                        <div className="operations-id">OP-{id}</div>
                        <span className="operations-subtext">
                          Ticket #{ticketId ?? "—"}
                        </span>
                      </td>

                      <td>
                        <div className="operations-cell-main">
                          {destination}
                        </div>
                        <span className="operations-subtext">
                          {shipmentType}
                          {(operation.weight ?? operation.Weight) != null
                            ? ` · ${operation.weight ?? operation.Weight} kg`
                            : ""}
                        </span>
                      </td>

                      <td>
                        <div className="operations-cell-main">
                          {vehiclePlate}
                        </div>
                        {vehicleModel && (
                          <span className="operations-subtext">
                            {vehicleModel}
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="operations-cell-main">
                          {driverName}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`operations-status operations-status-${status
                            .toLowerCase()
                            .replaceAll(" ", "-")}`}
                        >
                          <span className="operations-status-dot" />
                          {status}
                        </span>
                      </td>

                      <td>
                        <span className="operations-date">
                          {formatDate(createdAt)}
                        </span>
                      </td>

                      <td>
                        <div className="operations-actions">
                          {status === "Ready" && (
                            <button
                              type="button"
                              className="operations-action-button operations-start-button"
                              onClick={() =>
                                updateOperation(operation, "start")
                              }
                              disabled={
                                isBusy || busyOperationId !== null
                              }
                            >
                              {isBusy ? "Updating..." : "Start"}
                            </button>
                          )}

                          {status === "In Progress" && (
                            <>
                              <button
                                type="button"
                                className="operations-action-button operations-complete-button"
                                onClick={() =>
                                  updateOperation(operation, "complete")
                                }
                                disabled={
                                  isBusy || busyOperationId !== null
                                }
                              >
                                {isBusy ? "Updating..." : "Complete"}
                              </button>

                              <button
                                type="button"
                                className="operations-action-button operations-return-button"
                                onClick={() =>
                                  updateOperation(operation, "return")
                                }
                                disabled={
                                  isBusy || busyOperationId !== null
                                }
                              >
                                {isBusy ? "Updating..." : "Return"}
                              </button>
                            </>
                          )}

                          {(status === "Completed" ||
                            status === "Returned") && (
                            <span className="operations-finished-label">
                              {status === "Completed" ? "Finished" : "Returned"}
                            </span>
                          )}

                          {status === "Unknown" && (
                            <span className="operations-subtext">
                              Unsupported status
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default Operations;
