
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../../api/apiFetch.js";

const API_BASE = "http://localhost:5151/api/accounts";

const ACCOUNT_TYPES = [
  { value: 1, label: "Manager" },
  { value: 2, label: "Deputy Manager" },
  { value: 3, label: "Employee" },
];

const JOB_ROLES = [
  { value: 1, label: "Supervisor" },
  { value: 2, label: "Dispatch Employee" },
  { value: 3, label: "Fleet Responsible" },
  { value: 4, label: "Inventory Responsible" },
];

const PERMISSION_GROUPS = [
  {
    name: "Tickets",
    items: [
      ["Tickets.View", "View tickets"],
      ["Tickets.ViewDetails", "View ticket details"],
      ["Tickets.Create", "Create tickets"],
      ["Tickets.Review", "Review tickets"],
    ],
  },
  {
    name: "Vehicles",
    items: [
      ["Vehicles.View", "View vehicles"],
      ["Vehicles.ViewDetails", "View vehicle details"],
      ["Vehicles.Create", "Create vehicles"],
      ["Vehicles.Update", "Update vehicles"],
    ],
  },
  {
    name: "Drivers",
    items: [
      ["Drivers.View", "View drivers"],
      ["Drivers.ViewDetails", "View driver details"],
      ["Drivers.Create", "Create drivers"],
      ["Drivers.Update", "Update drivers"],
    ],
  },
  {
    name: "Employees",
    items: [
      ["Employees.View", "View employees"],
      ["Employees.ViewDetails", "View employee details"],
      ["Employees.Create", "Create employees"],
      ["Employees.Update", "Update employees"],
      ["Employees.ChangeWorkStatus", "Change employee work status"],
    ],
  },
  {
    name: "Inventory",
    items: [
      ["Inventory.ViewProducts", "View products"],
      ["Inventory.CreateProduct", "Create products"],
      ["Inventory.UpdateProduct", "Update products"],
      ["Inventory.ViewTransactions", "View transactions"],
      ["Inventory.ManageTransactions", "Manage transactions"],
    ],
  },
  {
    name: "Shipments",
    items: [
      ["Shipments.View", "View shipments"],
      ["Shipments.ViewDetails", "View shipment details"],
      ["Shipments.Create", "Create shipments"],
      ["Shipments.Update", "Update shipments"],
    ],
  },
  {
    name: "Reports",
    items: [
      ["Reports.ViewOperational", "View operational reports"],
      ["Reports.ViewFinancial", "View financial reports"],
      ["Reports.ViewCosts", "View costs"],
      ["Reports.ViewProfitAndLoss", "View profit and loss"],
    ],
  },
  {
    name: "Accounts",
    items: [
      ["Accounts.View", "View accounts"],
      ["Accounts.Create", "Create accounts"],
      ["Accounts.Update", "Update accounts"],
      ["Accounts.ManagePermissions", "Manage permissions"],
    ],
  },
];

const EMPTY_FORM = {
  fullName: "",
  jobTitle: "",
  accountType: 3,
  jobRole: 1,
  password: "",
};

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errors = Array.isArray(data.errors)
      ? data.errors
      : [];

    const details = errors
      .map((error) =>
        typeof error === "string"
          ? error
          : error.description ?? error.Description ?? ""
      )
      .filter(Boolean);

    const message = data.message || data.title ||
      `Request failed (${response.status}).`;

    throw new Error(
      [message, ...details].join(" ")
    );
  }

  return data;
}

function getAccountTypeLabel(value) {
  return (
    ACCOUNT_TYPES.find(
      (item) =>
        item.value === Number(value) ||
        item.label === value
    )?.label || String(value ?? "Unknown")
  );
}

function getJobRoleLabel(value) {
  if (Number(value) === 0 || value === "None") {
    return "—";
  }

  return (
    JOB_ROLES.find(
      (item) =>
        item.value === Number(value) ||
        item.label === value
    )?.label || String(value ?? "Unknown")
  );
}

function normalizeAccount(account) {
  return {
    id: account.id ?? account.Id,
    employeeCode: account.employeeCode ?? account.EmployeeCode,
    fullName: account.fullName ?? account.FullName,
    jobTitle: account.jobTitle ?? account.JobTitle ?? "",
    accountType: account.accountType ?? account.AccountType,
    jobRole: account.jobRole ?? account.JobRole,
    employeeIsActive:
      account.employeeIsActive ?? account.EmployeeIsActive ?? true,
    accountIsActive:
      account.accountIsActive ?? account.AccountIsActive ??
      account.isActive ?? account.IsActive ?? true,
    workStatus: account.workStatus ?? account.WorkStatus,
  };
}

function validatePassword(password) {
  if (password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter (a-z).";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter (A-Z).";
  }

  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one digit (0-9).";
  }

  return "";
}

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [selectedAccount, setSelectedAccount] = useState(null);
  const [permissionData, setPermissionData] = useState(null);
  const [permissionsLoading, setPermissionsLoading] = useState(false);
  const [permissionSaving, setPermissionSaving] = useState("");
  const [search, setSearch] = useState("");

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch(API_BASE);
      const data = await readResponse(response);

      setAccounts(
        (Array.isArray(data) ? data : []).map(normalizeAccount)
      );
    } catch (err) {
      setError(err.message || "Could not load accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  function openCreateForm() {
    setEditingAccount(null);
    setForm({ ...EMPTY_FORM });
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function openEditForm(account) {
    setEditingAccount(account);

    setForm({
      fullName: account.fullName || "",
      jobTitle: account.jobTitle || "",
      accountType:
        Number(account.accountType) ||
        ACCOUNT_TYPES.find(
          (item) => item.label === account.accountType
        )?.value ||
        3,
      jobRole:
        Number(account.jobRole) ||
        JOB_ROLES.find(
          (item) => item.label === account.jobRole
        )?.value ||
        0,
      password: "",
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingAccount(null);
    setForm({ ...EMPTY_FORM });
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]:
        name === "accountType" || name === "jobRole"
          ? Number(value)
          : value,
    }));
  }

  async function handleSaveAccount(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    if (!editingAccount) {
      const passwordError = validatePassword(form.password);

      if (passwordError) {
        setError(passwordError);
        return;
      }
    }

    const jobRole =
      form.accountType !== 3 ? 0 : form.jobRole;

    if (form.accountType === 3 && jobRole === 0) {
      setError("Select a job role for employee accounts.");
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      jobTitle: form.jobTitle.trim(),
      accountType: form.accountType,
      jobRole,
    };

    if (!editingAccount) {
      payload.password = form.password;
    }

    setSaving(true);

    try {
      const response = await apiFetch(
        editingAccount
          ? `${API_BASE}/${editingAccount.id}`
          : API_BASE,
        {
          method: editingAccount ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      await readResponse(response);

      closeForm();

      setSuccess(
        editingAccount
          ? "Account updated successfully."
          : "Account created successfully."
      );

      await loadAccounts();
    } catch (err) {
      setError(err.message || "Could not save account.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAccountStatus(account) {
    const nextStatus = !account.accountIsActive;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} ${account.fullName}'s account?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(
        `${API_BASE}/${account.id}/active-status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(nextStatus),
        }
      );

      await readResponse(response);

      setSuccess(
        `Account ${nextStatus ? "activated" : "deactivated"} successfully.`
      );

      await loadAccounts();
    } catch (err) {
      setError(err.message || "Could not update account status.");
    }
  }

  async function openPermissions(account) {
    setSelectedAccount(account);
    setPermissionData(null);
    setPermissionsLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(
        `${API_BASE}/${account.id}/permissions`
      );

      const data = await readResponse(response);

      setPermissionData({
        effectivePermissions:
          data.effectivePermissions ?? data.EffectivePermissions ?? [],
        overrides: data.overrides ?? data.Overrides ?? [],
      });
    } catch (err) {
      setError(err.message || "Could not load permissions.");
    } finally {
      setPermissionsLoading(false);
    }
  }

  async function updatePermission(permissionCode, isGranted) {
    if (!selectedAccount) return;

    setPermissionSaving(permissionCode);
    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(
        `${API_BASE}/${selectedAccount.id}/permissions`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            permissionCode,
            isGranted,
          }),
        }
      );

      await readResponse(response);
      await openPermissions(selectedAccount);
      setSuccess("Permission updated successfully.");
    } catch (err) {
      setError(err.message || "Could not update permission.");
    } finally {
      setPermissionSaving("");
    }
  }

  async function resetPermission(permissionCode) {
    if (!selectedAccount) return;

    setPermissionSaving(permissionCode);
    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(
        `${API_BASE}/${selectedAccount.id}/permissions/${encodeURIComponent(permissionCode)}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        await readResponse(response);
      }

      await openPermissions(selectedAccount);
      setSuccess("Permission reset to its role default.");
    } catch (err) {
      setError(err.message || "Could not reset permission.");
    } finally {
      setPermissionSaving("");
    }
  }

  const filteredAccounts = accounts.filter((account) => {
    const query = search.trim().toLowerCase();

    return (
      !query ||
      account.fullName?.toLowerCase().includes(query) ||
      account.employeeCode?.toLowerCase().includes(query) ||
      account.jobTitle?.toLowerCase().includes(query)
    );
  });

  const effectivePermissions = new Set(
    permissionData?.effectivePermissions || []
  );

  const overrides = new Map(
    (permissionData?.overrides || []).map((item) => [
      item.permissionCode ?? item.PermissionCode,
      item.isGranted ?? item.IsGranted,
    ])
  );

  return (
    <section className="accounts-page">
      <header className="accounts-heading">
        <div>
          <p className="accounts-eyebrow">ADMINISTRATION</p>
          <h1>Accounts & Permissions</h1>
          <p className="accounts-subtitle">
            Manage login accounts, roles, account status and access permissions.
          </p>
        </div>

        <button
          className="accounts-primary-button"
          onClick={openCreateForm}
          type="button"
        >
          + Create account
        </button>
      </header>

      {(error || success) && (
        <div
          className={`accounts-alert ${error ? "is-error" : "is-success"}`}
          role="status"
        >
          <span>{error || success}</span>
          <button
            type="button"
            onClick={() => {
              setError("");
              setSuccess("");
            }}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      <div className="accounts-toolbar">
        <div>
          <strong>{accounts.length}</strong>
          <span> total accounts</span>
        </div>

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, code or job title..."
          aria-label="Search accounts"
        />
      </div>

      <div className="accounts-table-wrapper">
        {loading ? (
          <div className="accounts-empty">Loading accounts...</div>
        ) : filteredAccounts.length === 0 ? (
          <div className="accounts-empty">
            {error
              ? "Accounts could not be loaded."
              : "No accounts match your search."}
          </div>
        ) : (
          <table className="accounts-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Account type</th>
                <th>Job role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAccounts.map((account) => (
                <tr key={account.id}>
                  <td>
                    <div className="account-employee">
                      <strong>{account.fullName}</strong>
                      <span>{account.employeeCode}</span>
                      {account.jobTitle && (
                        <small>{account.jobTitle}</small>
                      )}
                    </div>
                  </td>

                  <td>{getAccountTypeLabel(account.accountType)}</td>
                  <td>{getJobRoleLabel(account.jobRole)}</td>

                  <td>
                    <span
                      className={`account-status ${
                        account.accountIsActive && account.employeeIsActive
                          ? "is-active"
                          : "is-inactive"
                      }`}
                    >
                      {account.accountIsActive && account.employeeIsActive
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <div className="account-actions">
                      <button
                        type="button"
                        className="accounts-small-button"
                        onClick={() => openEditForm(account)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="accounts-small-button"
                        onClick={() => openPermissions(account)}
                      >
                        Permissions
                      </button>

                      <button
                        type="button"
                        className="accounts-small-button"
                        onClick={() => toggleAccountStatus(account)}
                      >
                        {account.accountIsActive ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <div
          className="accounts-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="accounts-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-form-title"
          >
            <div className="accounts-modal-heading">
              <div>
                <p className="accounts-eyebrow">ACCOUNT MANAGEMENT</p>
                <h2 id="account-form-title">
                  {editingAccount ? "Edit account" : "Create account"}
                </h2>
              </div>

              <button
                type="button"
                className="accounts-close-button"
                onClick={closeForm}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveAccount}>
              <label>
                Full name
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleFormChange}
                  maxLength={150}
                  required
                />
              </label>

              <label>
                Job title
                <input
                  name="jobTitle"
                  value={form.jobTitle}
                  onChange={handleFormChange}
                  maxLength={100}
                />
              </label>

              <label>
                Account type
                <select
                  name="accountType"
                  value={form.accountType}
                  onChange={handleFormChange}
                >
                  {ACCOUNT_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>

              {form.accountType === 3 && (
                <label>
                  Job role
                  <select
                    name="jobRole"
                    value={form.jobRole}
                    onChange={handleFormChange}
                    required
                  >
                    {JOB_ROLES.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {!editingAccount && (
                <label>
                  Initial password
                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleFormChange}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                  <small>
                    At least 8 characters, with uppercase, lowercase and a number.
                  </small>
                </label>
              )}

              <div className="accounts-form-actions">
                <button
                  type="button"
                  className="accounts-secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="accounts-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingAccount
                      ? "Save changes"
                      : "Create account"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedAccount && (
        <div
          className="accounts-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedAccount(null);
              setPermissionData(null);
            }
          }}
        >
          <section
            className="accounts-modal accounts-permissions-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="permissions-title"
          >
            <div className="accounts-modal-heading">
              <div>
                <p className="accounts-eyebrow">ACCESS CONTROL</p>
                <h2 id="permissions-title">Permissions</h2>
                <p className="accounts-subtitle">
                  {selectedAccount.fullName} · {selectedAccount.employeeCode}
                </p>
              </div>

              <button
                type="button"
                className="accounts-close-button"
                onClick={() => {
                  setSelectedAccount(null);
                  setPermissionData(null);
                }}
                aria-label="Close permissions"
              >
                ×
              </button>
            </div>

            <p className="accounts-permissions-note">
              Each permission can be granted or denied for this account.
              Reset an override to restore the role's default.
            </p>

            {permissionsLoading ? (
              <div className="accounts-empty">Loading permissions...</div>
            ) : permissionData ? (
              <div className="accounts-permission-groups">
                {PERMISSION_GROUPS.map((group) => (
                  <section
                    className="accounts-permission-group"
                    key={group.name}
                  >
                    <h3>{group.name}</h3>

                    {group.items.map(([code, label]) => {
                      const hasOverride = overrides.has(code);
                      const granted = effectivePermissions.has(code);
                      const busy = permissionSaving === code;

                      return (
                        <div className="accounts-permission-row" key={code}>
                          <div>
                            <strong>{label}</strong>
                            <small>{code}</small>
                          </div>

                          <div className="accounts-permission-controls">
                            <label className="accounts-permission-toggle">
                              <input
                                type="checkbox"
                                checked={granted}
                                disabled={Boolean(permissionSaving)}
                                onChange={(event) =>
                                  updatePermission(code, event.target.checked)
                                }
                              />
                              <span>{granted ? "Granted" : "Denied"}</span>
                            </label>

                            <button
                              type="button"
                              className="accounts-reset-button"
                              disabled={!hasOverride || Boolean(permissionSaving)}
                              onClick={() => resetPermission(code)}
                              title="Restore role default"
                            >
                              {busy ? "Saving..." : "Reset"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </section>
                ))}
              </div>
            ) : (
              <div className="accounts-empty">
                Permission data could not be loaded.
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}

export default Accounts;
