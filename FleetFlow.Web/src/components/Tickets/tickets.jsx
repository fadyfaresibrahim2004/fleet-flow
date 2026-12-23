
import { useCallback, useEffect, useMemo, useState } from 'react'
import CreateTicketModal from './CreateTicketModal'
import { apiFetch } from '../../api/apiFetch'

const API_URL = 'http://localhost:5151/api/Tickets'

const statusNames = {
  0: 'Pending',
  1: 'Deferred',
  2: 'Accepted',
  3: 'Rejected',
  4: 'Completed',
}

function getStatusName(status) {
  if (typeof status === 'string') {
    const normalized = status.trim().toLowerCase()
    return (
      Object.values(statusNames).find(
        (name) => name.toLowerCase() === normalized
      ) ?? status
    )
  }

  return statusNames[Number(status)] ?? 'Unknown'
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

function toLocalDateTimeValue(date) {
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16)
}

async function readError(response) {
  try {
    const data = await response.json()
    return (
      data.message ||
      data.detail ||
      data.title ||
      (Array.isArray(data.errors) ? data.errors.join(' ') : '') ||
      `Request failed (${response.status}).`
    )
  } catch {
    return `Request failed (${response.status}).`
  }
}

function Tickets() {
  const [tickets, setTickets] = useState([])
  const [isCreateTicketModalOpen, setIsCreateTicketModalOpen] =
    useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reviewTicket, setReviewTicket] = useState(null)
  const [reviewAction, setReviewAction] = useState('')
  const [departureTime, setDepartureTime] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [savingReview, setSavingReview] = useState(false)
  const [reviewError, setReviewError] = useState('')

  const loadTickets = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await apiFetch(API_URL)

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Your session has expired. Please sign in again.')
        }

        if (response.status === 403) {
          throw new Error('You do not have permission to view tickets.')
        }

        throw new Error(await readError(response))
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        throw new Error('The server returned an unexpected tickets response.')
      }

      setTickets(data)
    } catch (err) {
      setError(err.message || 'Could not connect to the server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTickets()
  }, [loadTickets])

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase()

    return tickets.filter((ticket) => {
      const searchableValues = [
        ticket.id,
        ticket.shipmentType,
        ticket.destination,
        ticket.weight,
        ticket.driver?.fullName,
        ticket.vehicle?.plateNumber,
        ticket.vehicle?.registrationNumber,
        ticket.driverId,
        ticket.vehicleId,
      ]

      const matchesSearch = searchableValues.some((value) =>
        String(value ?? '').toLowerCase().includes(query)
      )

      const matchesStatus =
        statusFilter === '' ||
        getStatusName(ticket.status).toLowerCase() ===
          statusFilter.toLowerCase()

      return matchesSearch && matchesStatus
    })
  }, [tickets, search, statusFilter])

  const counts = useMemo(() => {
    const result = {
      Pending: 0,
      Deferred: 0,
      Accepted: 0,
      Rejected: 0,
      Completed: 0,
    }

    tickets.forEach((ticket) => {
      const status = getStatusName(ticket.status)
      if (Object.hasOwn(result, status)) result[status] += 1
    })

    return result
  }, [tickets])

  function openReview(ticket, action) {
    setReviewTicket(ticket)
    setReviewAction(action)
    setReviewError('')
    setRejectionReason('')
    setDepartureTime(
      action === 'Accept'
        ? toLocalDateTimeValue(new Date(Date.now() + 60 * 60 * 1000))
        : ''
    )
  }

  function closeReview() {
    if (savingReview) return
    setReviewTicket(null)
    setReviewAction('')
    setReviewError('')
  }

  async function submitReview(event) {
    event.preventDefault()
    if (!reviewTicket || savingReview) return

    setReviewError('')

    if (reviewAction === 'Reject' && !rejectionReason.trim()) {
      setReviewError('A rejection reason is required.')
      return
    }

    if (reviewAction === 'Accept' && !departureTime) {
      setReviewError('Please select an approved departure time.')
      return
    }

    const statusByAction = {
      Accept: 2,
      Reject: 3,
      Defer: 1,
    }

    const payload = {
      status: statusByAction[reviewAction],
    }

    if (reviewAction === 'Reject') {
      payload.rejectionReason = rejectionReason.trim()
    }

    if (reviewAction === 'Accept') {
      payload.approvedDepartureTime = new Date(departureTime).toISOString()
    }

    setSavingReview(true)

    try {
      const response = await apiFetch(
        `${API_URL}/${reviewTicket.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      )

      if (!response.ok) {
        throw new Error(await readError(response))
      }

      const successMessages = {
        Accept: 'Ticket accepted successfully.',
        Reject: 'Ticket rejected successfully.',
        Defer: 'Ticket deferred successfully.',
      }

      setNotice(successMessages[reviewAction])
      setReviewTicket(null)
      setReviewAction('')
      await loadTickets()
    } catch (err) {
      setReviewError(err.message || 'Could not update the ticket.')
    } finally {
      setSavingReview(false)
    }
  }

  const reviewableStatuses = ['Pending', 'Deferred']

  return (
    <section className="drivers-page">
      <div className="page-header">
        <div>
          <h1>Tickets</h1>
          <p>Manage shipment and return tickets</p>
        </div>

        <div className="tickets-header-actions">
          <button
            type="button"
            className="create-ticket-button"
            onClick={() => setIsCreateTicketModalOpen(true)}
          >
            <span>+</span>
            <span>Create Ticket</span>
          </button>

          <button
            type="button"
            className="cancel-button"
            onClick={loadTickets}
            disabled={loading}
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="drivers-summary">
        {[
          ['Total Tickets', tickets.length],
          ['Pending', counts.Pending],
          ['Accepted', counts.Accepted],
          ['Deferred', counts.Deferred],
          ['Rejected', counts.Rejected],
          ['Completed', counts.Completed],
        ].map(([label, count]) => (
          <div className="drivers-summary-card" key={label}>
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </div>

      <div className="drivers-toolbar">
        <input
          type="text"
          placeholder="Search by destination, driver, or vehicle..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="">All Statuses</option>
          {Object.values(statusNames).map((status) => (
            <option value={status} key={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <div role="status" className="drivers-success">
          <p>{notice}</p>
          <button type="button" onClick={() => setNotice('')}>
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="drivers-error">
          <p>{error}</p>
          <button type="button" onClick={loadTickets}>
            Retry
          </button>
        </div>
      )}

      <div className="drivers-table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Destination</th>
              <th>Weight (kg)</th>
              <th>Vehicle</th>
              <th>Driver</th>
              <th>Created At</th>
              <th>Departure</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="10">Loading tickets...</td>
              </tr>
            ) : filteredTickets.length === 0 ? (
              <tr>
                <td colSpan="10">
                  {error
                    ? 'Unable to load tickets.'
                    : search || statusFilter
                      ? 'No tickets match your search or selected status.'
                      : 'No tickets found.'}
                </td>
              </tr>
            ) : (
              filteredTickets.map((ticket) => {
                const status = getStatusName(ticket.status)
                const canReview = reviewableStatuses.includes(status)

                return (
                  <tr key={ticket.id}>
                    <td>{String(ticket.id).padStart(2, '0')}</td>
                    <td>{ticket.shipmentType || '—'}</td>
                    <td>{ticket.destination || '—'}</td>
                    <td>{ticket.weight ?? '—'}</td>
                    <td>
                      {ticket.vehicle?.plateNumber ||
                        ticket.vehicle?.registrationNumber ||
                        (ticket.vehicleId
                          ? `Vehicle #${ticket.vehicleId}`
                          : '—')}
                    </td>
                    <td>
                      {ticket.driver?.fullName ||
                        (ticket.driverId
                          ? `Driver #${ticket.driverId}`
                          : '—')}
                    </td>
                    <td>{formatDate(ticket.createdAt)}</td>
                    <td>{formatDate(ticket.approvedDepartureTime)}</td>
                    <td>{status}</td>
                    <td>
                      {canReview ? (
                        <div className="ticket-review-actions">
                          <button
                            type="button"
                            className="ticket-action-accept"
                            onClick={() => openReview(ticket, 'Accept')}
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            className="ticket-action-reject"
                            onClick={() => openReview(ticket, 'Reject')}
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            className="ticket-action-defer"
                            onClick={() => openReview(ticket, 'Defer')}
                          >
                            Defer
                          </button>
                        </div>
                      ) : (
                        <span>—</span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {reviewTicket && (
        <div className="ticket-review-overlay">
          <form
            className="ticket-review-modal"
            onSubmit={submitReview}
          >
            <h2>{reviewAction} Ticket #{reviewTicket.id}</h2>
            <p>
              {reviewTicket.shipmentType} — {reviewTicket.destination}
            </p>

            {reviewAction === 'Accept' && (
              <label>
                Approved departure time
                <input
                  type="datetime-local"
                  value={departureTime}
                  min={toLocalDateTimeValue(new Date())}
                  onChange={(event) => setDepartureTime(event.target.value)}
                  required
                />
              </label>
            )}

            {reviewAction === 'Reject' && (
              <label>
                Rejection reason
                <textarea
                  value={rejectionReason}
                  onChange={(event) =>
                    setRejectionReason(event.target.value.slice(0, 500))
                  }
                  maxLength={500}
                  rows={4}
                  placeholder="Explain why this ticket is being rejected..."
                  required
                />
              </label>
            )}

            {reviewAction === 'Defer' && (
              <p>This ticket will remain open for later review.</p>
            )}

            {reviewError && (
              <div role="alert" className="drivers-error">
                {reviewError}
              </div>
            )}

            <div className="ticket-review-modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={closeReview}
                disabled={savingReview}
              >
                Cancel
              </button>
              <button type="submit" disabled={savingReview}>
                {savingReview ? 'Saving...' : `Confirm ${reviewAction}`}
              </button>
            </div>
          </form>
        </div>
      )}

      {isCreateTicketModalOpen && (
        <CreateTicketModal
          onClose={() => setIsCreateTicketModalOpen(false)}
          onCreated={async () => {
            await loadTickets()
            setIsCreateTicketModalOpen(false)
          }}
        />
      )}
    </section>
  )
}

export default Tickets
