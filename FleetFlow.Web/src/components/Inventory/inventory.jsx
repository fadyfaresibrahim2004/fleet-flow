
import { useEffect, useState } from 'react'
import { apiFetch } from '../../api/apiFetch'

const API_URL = 'http://localhost:5151/api/Inventory/products'

function getStockStatus(quantity) {
  if (quantity === 0) return 'Out'
  if (quantity <= 20) return 'Low'
  return 'Good'
}

function getApiErrorMessage(status, fallback) {
  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (status === 403) {
    return 'You do not have permission to perform this action.'
  }

  return fallback
}

function Inventory() {
  const [period, setPeriod] = useState('weekly')
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({
    name: '',
    unit: '',
    initialQuantity: '0',
  })

  async function loadProducts() {
    setLoading(true)
    setError('')

    try {
      const response = await apiFetch(API_URL)

      if (!response.ok) {
        throw new Error(
          getApiErrorMessage(
            response.status,
            'Could not load products.'
          )
        )
      }

      const data = await response.json()
      setProducts(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.message ||
          'Could not connect to the API. Make sure FleetFlow.API is running on port 5151.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const quantity = Number(form.initialQuantity)

    if (!form.name.trim() || !form.unit.trim()) {
      setError('Enter the product name and unit.')
      return
    }

    if (!Number.isFinite(quantity) || quantity < 0) {
      setError('Quantity must be zero or greater.')
      return
    }

    setSaving(true)

    try {
      const response = await apiFetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          unit: form.unit.trim(),
          initialQuantity: quantity,
        }),
      })

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.title ||
            getApiErrorMessage(
              response.status,
              'Could not create the product.'
            )
        )
      }

      setForm({
        name: '',
        unit: '',
        initialQuantity: '0',
      })
      setShowForm(false)
      setSuccess('Product added successfully.')

      await loadProducts()
    } catch (err) {
      setError(
        err.message ||
          'Could not connect to the API. Check that the backend is running.'
      )
    } finally {
      setSaving(false)
    }
  }

  const filteredProducts = products.filter((product) => {
    const status = getStockStatus(Number(product.quantity))
    const query = search.toLowerCase()

    const matchesSearch =
      String(product.name ?? '').toLowerCase().includes(query) ||
      String(product.id).includes(search)

    const matchesStatus = !stockFilter || status === stockFilter

    return matchesSearch && matchesStatus
  })

  const lowStockCount = products.filter(
    (product) =>
      Number(product.quantity) > 0 &&
      Number(product.quantity) <= 20
  ).length

  const outOfStockCount = products.filter(
    (product) => Number(product.quantity) === 0
  ).length

  const chartProducts = products.slice(0, 4)
  const maxQuantity = Math.max(
    ...chartProducts.map((product) => Number(product.quantity) || 0),
    1
  )

  return (
    <section className="inventory-page">
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p>Manage products, stock levels and inventory performance</p>
        </div>

        <button
          type="button"
          className="create-ticket-button"
          onClick={() => {
            setError('')
            setSuccess('')
            setShowForm(true)
          }}
        >
          <span>+</span>
          <span>Add Product</span>
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}

      <div className="inventory-summary">
        <div className="inventory-summary-card">
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>

        <div className="inventory-summary-card">
          <span>Low Stock</span>
          <strong>{lowStockCount}</strong>
        </div>

        <div className="inventory-summary-card">
          <span>Out of Stock</span>
          <strong>{outOfStockCount}</strong>
        </div>
      </div>

      <div className="inventory-toolbar">
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={stockFilter}
          onChange={(event) => setStockFilter(event.target.value)}
        >
          <option value="">All Stock</option>
          <option value="Good">Available</option>
          <option value="Low">Low Stock</option>
          <option value="Out">Out of Stock</option>
        </select>
      </div>

      <div className="inventory-table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Unit</th>
              <th>Quantity</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading products...</td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="6">
                  {error ? 'Unable to load products.' : 'No products found.'}
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const status = getStockStatus(Number(product.quantity))

                return (
                  <tr key={product.id}>
                    <td>{String(product.id).padStart(2, '0')}</td>
                    <td>{product.name}</td>
                    <td>{product.unit}</td>
                    <td>{Number(product.quantity).toLocaleString()}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          status === 'Good'
                            ? 'available'
                            : status === 'Low'
                              ? 'low'
                              : 'out'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td>—</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="inventory-performance">
        <div className="inventory-performance-header">
          <div>
            <h2>Product Performance</h2>
            <p>Stock quantity for the first four products</p>
          </div>

          <div className="period-selector">
            <label htmlFor="performance-period">Period</label>
            <select
              id="performance-period"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="custom">Custom</option>
            </select>
          </div>
        </div>

        {period === 'custom' && (
          <div className="custom-date-range">
            <div className="form-group">
              <label htmlFor="start-date">Start Date</label>
              <input id="start-date" type="date" />
            </div>

            <div className="form-group">
              <label htmlFor="end-date">End Date</label>
              <input id="end-date" type="date" />
            </div>
          </div>
        )}

        <div className="inventory-chart">
          <div className="chart-y-axis">
            <span>100%</span>
            <span>80%</span>
            <span>60%</span>
            <span>40%</span>
            <span>20%</span>
            <span>0%</span>
          </div>

          <div className="chart-area">
            <div className="chart-grid">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="chart-bars">
              {chartProducts.map((product) => {
                const height =
                  (Number(product.quantity) / maxQuantity) * 100

                return (
                  <div className="chart-bar-group" key={product.id}>
                    <div
                      className="chart-bar"
                      style={{ height: `${height}%` }}
                    />
                    <span>{product.name}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div
          className="inventory-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowForm(false)
            }
          }}
        >
          <div
            className="inventory-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-product-title"
          >
            <div className="inventory-modal-header">
              <div>
                <h2 id="add-product-title">Add Product</h2>
                <p>Enter product details and opening stock.</p>
              </div>

              <button
                type="button"
                aria-label="Close"
                disabled={saving}
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="product-name">Product Name</label>
                <input
                  id="product-name"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="product-unit">Unit</label>
                <input
                  id="product-unit"
                  placeholder="e.g. L, pcs, kg"
                  value={form.unit}
                  onChange={(event) =>
                    setForm({ ...form, unit: event.target.value })
                  }
                  maxLength={30}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="initial-quantity">Opening Quantity</label>
                <input
                  id="initial-quantity"
                  type="number"
                  min="0"
                  step="0.001"
                  value={form.initialQuantity}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      initialQuantity: event.target.value,
                    })
                  }
                  required
                />
              </div>

              {error && <p role="alert">{error}</p>}

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default Inventory
