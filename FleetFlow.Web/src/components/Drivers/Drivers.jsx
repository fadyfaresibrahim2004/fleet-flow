
import { useCallback, useEffect, useMemo, useState } from 'react'
import AddDriverModal from './AddDriverModal'
import { apiFetch } from '../../api/apiFetch'

const API_URL = 'http://localhost:5151/api/Drivers'

const statusNames = {
  0: 'Available',
  1: 'On Leave',
  2: 'Unavailable',
}

function getStatusName(status) {
  return statusNames[Number(status)] ?? 'Unknown'
}

function Drivers() {
  const [drivers, setDrivers] = useState([])
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false)
  const [editingDriver, setEditingDriver] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDrivers = useCallback(async () => {
    setError('')

    try {
      const response = await apiFetch(API_URL)

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Your session has expired. Please sign in again.')
        }

        if (response.status === 403) {
          throw new Error('You do not have permission to view drivers.')
        }

        throw new Error('Could not load drivers.')
      }

      const data = await response.json()
      setDrivers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Could not connect to the server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDrivers()
  }, [loadDrivers])

  const filteredDrivers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return drivers.filter((driver) => {
      const matchesSearch = [
        driver.fullName,
        driver.licenseNumber,
        driver.phoneNumber,
      ].some((value) =>
        String(value ?? '').toLowerCase().includes(query)
      )

      const matchesStatus =
        statusFilter === '' ||
        Number(driver.status) === Number(statusFilter)

      return matchesSearch && matchesStatus
    })
  }, [drivers, search, statusFilter])

  const availableCount = drivers.filter(
    (driver) => Number(driver.status) === 0
  ).length

  const onLeaveCount = drivers.filter(
    (driver) => Number(driver.status) === 1
  ).length

  const unavailableCount = drivers.filter(
    (driver) => Number(driver.status) === 2
  ).length

  function openAddModal() {
    setEditingDriver(null)
    setIsDriverModalOpen(true)
  }

  function openEditModal(driver) {
    setEditingDriver(driver)
    setIsDriverModalOpen(true)
  }

  function closeDriverModal() {
    setIsDriverModalOpen(false)
    setEditingDriver(null)
  }

  return (
    <section className="drivers-page">
      <div className="page-header">
        <div>
          <h1>Drivers</h1>
          <p>Manage drivers and their availability</p>
        </div>

        <button
          type="button"
          className="create-ticket-button"
          onClick={openAddModal}
        >
          <span>+</span>
          <span>Add Driver</span>
        </button>
      </div>

      <div className="drivers-summary">
        <div className="drivers-summary-card">
          <span>Total Drivers</span>
          <strong>{drivers.length}</strong>
        </div>

        <div className="drivers-summary-card">
          <span>Available</span>
          <strong>{availableCount}</strong>
        </div>

        <div className="drivers-summary-card">
          <span>On Leave</span>
          <strong>{onLeaveCount}</strong>
        </div>

        <div className="drivers-summary-card">
          <span>Unavailable</span>
          <strong>{unavailableCount}</strong>
        </div>
      </div>

      <div className="drivers-toolbar">
        <input
          type="text"
          placeholder="Search by name, license, or phone..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="0">Available</option>
          <option value="1">On Leave</option>
          <option value="2">Unavailable</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="drivers-error">
          <p>{error}</p>
          <button type="button" onClick={loadDrivers}>
            Retry
          </button>
        </div>
      )}

      <div className="drivers-table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>License Number</th>
              <th>Phone Number</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading drivers...</td>
              </tr>
            ) : filteredDrivers.length === 0 ? (
              <tr>
                <td colSpan="6">
                  {error
                    ? 'Unable to load drivers.'
                    : 'No drivers found.'}
                </td>
              </tr>
            ) : (
              filteredDrivers.map((driver) => (
                <tr key={driver.id}>
                  <td>{String(driver.id).padStart(2, '0')}</td>
                  <td>{driver.fullName}</td>
                  <td>{driver.licenseNumber}</td>
                  <td>{driver.phoneNumber}</td>
                  <td>{getStatusName(driver.status)}</td>
                  <td>
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={() => openEditModal(driver)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isDriverModalOpen && (
        <AddDriverModal
          driver={editingDriver}
          onClose={closeDriverModal}
          onCreated={loadDrivers}
        />
      )}
    </section>
  )
}

export default Drivers
