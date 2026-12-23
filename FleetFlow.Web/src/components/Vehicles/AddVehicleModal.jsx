
import { useEffect, useState } from 'react'
import { apiFetch } from '../../api/apiFetch'

const API_URL = 'http://localhost:5151/api/Vehicles'

const statusValues = {
  Available: 0,
  Assignment: 1,
  Unavailable: 2,
}

const statusNames = ['Available', 'Assignment', 'Unavailable']

function AddVehicleModal({ onClose, onCreated, vehicle }) {
  const isEditing = Boolean(vehicle)

  const [plateNumber, setPlateNumber] = useState('')
  const [model, setModel] = useState('')
  const [status, setStatus] = useState('Available')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (vehicle) {
      setPlateNumber(vehicle.plateNumber ?? '')
      setModel(vehicle.model ?? '')

      const vehicleStatus =
        typeof vehicle.status === 'number'
          ? statusNames[vehicle.status]
          : vehicle.status

      setStatus(
        statusValues[vehicleStatus] !== undefined
          ? vehicleStatus
          : 'Available',
      )
    } else {
      setPlateNumber('')
      setModel('')
      setStatus('Available')
    }

    setError('')
  }, [vehicle])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!plateNumber.trim() || !model.trim()) {
      setError('Plate number and model are required.')
      return
    }

    const payload = {
      plateNumber: plateNumber.trim(),
      model: model.trim(),
      status: statusValues[status],
    }

    setIsSaving(true)

    try {
      const response = await apiFetch(
        isEditing ? `${API_URL}/${vehicle.id}` : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        },
      )

      if (!response.ok) {
        const message = await response.text()

        if (response.status === 401) {
          throw new Error(
            'HTTP 401: Your session has expired. Please sign in again.',
          )
        }

        if (response.status === 403) {
          throw new Error(
            'HTTP 403: You do not have permission to save vehicles.',
          )
        }

        throw new Error(
          `HTTP ${response.status}: ${message || 'Could not save vehicle.'}`,
        )
      }

      await onCreated()
      onClose()
    } catch (err) {
      console.error('Save vehicle failed:', err)
      setError(err.message || 'Something went wrong.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="create-ticket-modal">
        <div className="modal-header">
          <div>
            <h2>{isEditing ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
            <p>
              {isEditing
                ? 'Update vehicle information'
                : 'Add a new vehicle to the fleet'}
            </p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            disabled={isSaving}
          >
            ×
          </button>
        </div>

        <form className="create-ticket-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="plate-number">Plate Number</label>
            <input
              id="plate-number"
              value={plateNumber}
              onChange={(event) => setPlateNumber(event.target.value)}
              placeholder="Enter plate number"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="vehicle-model">Model</label>
            <input
              id="vehicle-model"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              placeholder="Enter vehicle model"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="vehicle-status">Status</label>
            <select
              id="vehicle-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="Available">Available</option>
              <option value="Assignment">Assignment</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </div>

          {error && <p role="alert">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-ticket-button"
              disabled={isSaving}
            >
              {isSaving
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddVehicleModal
