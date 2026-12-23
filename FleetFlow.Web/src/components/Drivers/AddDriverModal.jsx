
import { useEffect, useState } from 'react'

const API_URL = 'http://localhost:5151/api/Drivers'

const statuses = [
  { label: 'Available', value: 0 },
  { label: 'On Leave', value: 1 },
  { label: 'Unavailable', value: 2 },
]

function AddDriverModal({ onClose, onCreated, driver = null }) {
  const isEditing = Boolean(driver)

  const [fullName, setFullName] = useState(driver?.fullName ?? '')
  const [licenseNumber, setLicenseNumber] = useState(
    driver?.licenseNumber ?? ''
  )
  const [phoneNumber, setPhoneNumber] = useState(
    driver?.phoneNumber ?? ''
  )
  const [status, setStatus] = useState(Number(driver?.status ?? 0))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setFullName(driver?.fullName ?? '')
    setLicenseNumber(driver?.licenseNumber ?? '')
    setPhoneNumber(driver?.phoneNumber ?? '')
    setStatus(Number(driver?.status ?? 0))
    setError('')
  }, [driver])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (
      !fullName.trim() ||
      !licenseNumber.trim() ||
      !phoneNumber.trim()
    ) {
      setError('Name, license number, and phone number are required.')
      return
    }

    const token = sessionStorage.getItem('fleetflow_token')

    if (!token) {
      setError('Your session has expired. Please sign in again.')
      return
    }

    setSaving(true)

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${driver.id}` : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            licenseNumber: licenseNumber.trim(),
            phoneNumber: phoneNumber.trim(),
            status: Number(status),
          }),
        }
      )

      if (response.status === 401) {
        throw new Error('Your session is invalid or expired. Please sign in again.')
      }

      if (response.status === 403) {
        throw new Error('You do not have permission to perform this action.')
      }

      if (!response.ok) {
        const message = await response.text()
        throw new Error(
          message || `Could not ${isEditing ? 'update' : 'create'} driver.`
        )
      }

      await onCreated?.()
      onClose()
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="create-ticket-modal">
        <div className="modal-header">
          <div>
            <h2>{isEditing ? 'Edit Driver' : 'Add Driver'}</h2>
            <p>
              {isEditing
                ? 'Update driver information'
                : 'Add a new driver to the fleet'}
            </p>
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
          <div className="form-group">
            <label htmlFor="driver-name">Name</label>
            <input
              id="driver-name"
              type="text"
              placeholder="Enter driver name"
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="license-number">License Number</label>
            <input
              id="license-number"
              type="text"
              placeholder="Enter license number"
              maxLength={30}
              value={licenseNumber}
              onChange={(event) => setLicenseNumber(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="driver-phone">Phone Number</label>
            <input
              id="driver-phone"
              type="tel"
              placeholder="Enter phone number"
              maxLength={20}
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="driver-status">Status</label>
            <select
              id="driver-status"
              value={status}
              onChange={(event) => setStatus(Number(event.target.value))}
            >
              {statuses.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {error && <p role="alert">{error}</p>}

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
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Driver'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddDriverModal
