

import { useEffect, useState } from 'react'
import { apiFetch } from '../../api/apiFetch'

const API_BASE_URL = 'http://localhost:5151/api'

const driverStatuses = {
  0: 'Available',
  1: 'On Leave',
  2: 'Unavailable',
}

const vehicleStatuses = {
  0: 'Available',
  1: 'Assigned',
  2: 'Unavailable',
}

function getStatusName(status, names) {
  if (typeof status === 'string') {
    return status.trim()
  }

  return names[Number(status)] ?? 'Unknown'
}

async function readError(response) {
  try {
    const data = await response.json()

    if (data.message) return data.message

    if (data.errors) {
      return Object.values(data.errors).flat().join(' ')
    }

    if (data.title) return data.title
  } catch {
    // The response may not contain JSON.
  }

  if (response.status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (response.status === 403) {
    return 'You do not have permission to perform this action.'
  }

  return `Request failed (${response.status}).`
}

function CreateTicketModal({ onClose, onCreated }) {
  const [shipmentType, setShipmentType] = useState('Shipment')
  const [vehicleId, setVehicleId] = useState('')
  const [driverId, setDriverId] = useState('')
  const [destination, setDestination] = useState('')
  const [weight, setWeight] = useState('')

  const [vehicles, setVehicles] = useState([])
  const [drivers, setDrivers] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadFormData() {
      setLoading(true)
      setError('')

      try {
        const [vehiclesResponse, driversResponse] = await Promise.all([
          apiFetch(`${API_BASE_URL}/Vehicles`),
          apiFetch(`${API_BASE_URL}/Drivers`),
        ])

        if (!vehiclesResponse.ok) {
          throw new Error(await readError(vehiclesResponse))
        }

        if (!driversResponse.ok) {
          throw new Error(await readError(driversResponse))
        }

        const [vehiclesData, driversData] = await Promise.all([
          vehiclesResponse.json(),
          driversResponse.json(),
        ])

        if (cancelled) return

        const availableVehicles = (
          Array.isArray(vehiclesData) ? vehiclesData : []
        ).filter(
          (vehicle) =>
            getStatusName(vehicle.status, vehicleStatuses)
              .toLowerCase() === 'available'
        )

        const availableDrivers = (
          Array.isArray(driversData) ? driversData : []
        ).filter(
          (driver) =>
            getStatusName(driver.status, driverStatuses)
              .toLowerCase() === 'available'
        )

        setVehicles(availableVehicles)
        setDrivers(availableDrivers)
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load vehicles and drivers.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadFormData()

    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!vehicleId || !driverId) {
      setError('Please select an available vehicle and driver.')
      return
    }

    if (!destination.trim()) {
      setError('Please enter the destination.')
      return
    }

    if (!Number.isFinite(Number(weight)) || Number(weight) <= 0) {
      setError('Weight must be greater than zero.')
      return
    }

    const ticketPayload = {
      shipmentType,
      destination: destination.trim(),
      weight: Number(weight),
      vehicleId: Number(vehicleId),
      driverId: Number(driverId),
    }

    setSaving(true)

    try {
      const response = await apiFetch(`${API_BASE_URL}/Tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ticketPayload),
      })

      if (!response.ok) {
        throw new Error(await readError(response))
      }

      const createdTicket =
        response.status === 204
          ? null
          : await response.json().catch(() => null)

      if (onCreated) {
        await onCreated(createdTicket)
      }

      onClose()
    } catch (err) {
      setError(err.message || 'Could not create the ticket.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="create-ticket-modal">
        <div className="modal-header">
          <div>
            <h2>Create Ticket</h2>
            <p>Create a new shipment ticket</p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form className="create-ticket-form" onSubmit={handleSubmit}>
          {loading ? (
            <p>Loading available vehicles and drivers...</p>
          ) : (
            <>
              <div className="form-group">
                <label htmlFor="shipment-type">Shipment Type</label>
                <select
                  id="shipment-type"
                  value={shipmentType}
                  onChange={(event) => setShipmentType(event.target.value)}
                  required
                >
                  <option value="Shipment">Shipment</option>
                  <option value="Return">Return</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="vehicle">Vehicle</label>
                  <select
                    id="vehicle"
                    value={vehicleId}
                    onChange={(event) => setVehicleId(event.target.value)}
                    required
                  >
                    <option value="">Select available vehicle</option>

                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.plateNumber ||
                          vehicle.registrationNumber ||
                          `Vehicle #${vehicle.id}`}
                      </option>
                    ))}
                  </select>

                  {vehicles.length === 0 && (
                    <small>No available vehicles found.</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="driver">Driver</label>
                  <select
                    id="driver"
                    value={driverId}
                    onChange={(event) => setDriverId(event.target.value)}
                    required
                  >
                    <option value="">Select available driver</option>

                    {drivers.map((driver) => (
                      <option key={driver.id} value={driver.id}>
                        {driver.fullName} — {driver.licenseNumber}
                      </option>
                    ))}
                  </select>

                  {drivers.length === 0 && (
                    <small>No available drivers found.</small>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="destination">Destination</label>
                <input
                  id="destination"
                  type="text"
                  placeholder="Enter destination"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  maxLength={200}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="weight">Weight</label>

                <div className="weight-input">
                  <input
                    id="weight"
                    type="number"
                    min="0.01"
                    step="0.001"
                    placeholder="Enter weight"
                    value={weight}
                    onChange={(event) => setWeight(event.target.value)}
                    required
                  />

                  <span>kg</span>
                </div>
              </div>
            </>
          )}

          {error && (
            <p role="alert" className="ticket-form-error">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-ticket-button"
              disabled={
                loading ||
                saving ||
                Boolean(error) ||
                vehicles.length === 0 ||
                drivers.length === 0
              }
            >
              {saving ? 'Saving...' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateTicketModal
