
import { useCallback, useEffect, useState } from 'react'
import AddVehicleModal from './AddVehicleModal'
import { apiFetch } from '../../api/apiFetch'

const API_URL = 'http://localhost:5151/api/Vehicles'

const statusNames = ['Available', 'Assigned', 'Unavailable']

function getStatusName(status) {
  if (typeof status === 'number') {
    return statusNames[status] ?? 'Unknown'
  }

  if (typeof status === 'string') {
    const normalized = status.trim().toLowerCase()

    if (normalized === 'available') return 'Available'

    if (
      normalized === 'assigned' ||
      normalized === 'assignment'
    ) {
      return 'Assigned'
    }

    if (normalized === 'unavailable') return 'Unavailable'
  }

  return 'Unknown'
}

function Vehicles() {
  const [vehicles, setVehicles] = useState([])
  const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadVehicles = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await apiFetch(API_URL)

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Your session has expired. Please sign in again.')
        }

        if (response.status === 403) {
          throw new Error('You do not have permission to view vehicles.')
        }

        throw new Error('Could not load vehicles.')
      }

      const data = await response.json()
      setVehicles(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Could not load vehicles.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadVehicles()
  }, [loadVehicles])

  const filteredVehicles = vehicles.filter((vehicle) => {
    const query = search.trim().toLowerCase()

    const plateNumber = (vehicle.plateNumber ?? '')
      .trim()
      .toLowerCase()

    const model = (vehicle.model ?? '')
      .trim()
      .toLowerCase()

    const status = getStatusName(vehicle.status).toLowerCase()

    const matchesSearch =
      !query ||
      plateNumber.includes(query) ||
      model.includes(query) ||
      status.includes(query)

    const matchesStatus =
      !statusFilter ||
      getStatusName(vehicle.status) === statusFilter

    return matchesSearch && matchesStatus
  })

  function openAddModal() {
    setError('')
    setEditingVehicle(null)
    setIsAddVehicleOpen(true)
  }

  function openEditModal(vehicle) {
    setError('')
    setEditingVehicle(vehicle)
    setIsAddVehicleOpen(true)
  }

  function closeModal() {
    setIsAddVehicleOpen(false)
    setEditingVehicle(null)
  }

  return (
    <section className="vehicles-page">
      <div className="page-header">
        <div>
          <h1>Vehicles</h1>
          <p>Manage fleet vehicles</p>
        </div>

        <button
          type="button"
          className="create-ticket-button"
          onClick={openAddModal}
        >
          <span>+</span>
          <span>Add Vehicle</span>
        </button>
      </div>

      <div className="vehicles-toolbar">
        <input
          type="text"
          placeholder="Search by plate, model, or status..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="">All Statuses</option>

          {statusNames.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={loadVehicles}>
            Retry
          </button>
        </div>
      )}

      <div className="vehicles-table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Plate Number</th>
              <th>Model</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">Loading vehicles...</td>
              </tr>
            ) : filteredVehicles.length === 0 ? (
              <tr>
                <td colSpan="5">
                  {error ? 'Unable to load vehicles.' : 'No vehicles found.'}
                </td>
              </tr>
            ) : (
              filteredVehicles.map((vehicle) => (
                <tr key={vehicle.id}>
                  <td>{vehicle.id}</td>
                  <td>{vehicle.plateNumber}</td>
                  <td>{vehicle.model}</td>
                  <td>{getStatusName(vehicle.status)}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => openEditModal(vehicle)}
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

      {isAddVehicleOpen && (
        <AddVehicleModal
          vehicle={editingVehicle}
          onClose={closeModal}
          onCreated={loadVehicles}
        />
      )}
    </section>
  )
}

export default Vehicles
