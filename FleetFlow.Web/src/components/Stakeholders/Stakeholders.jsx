import { useState } from 'react'

import AddStakeholderModal from './AddStakeholderModal'

function Stakeholders() {
  const [isAddStakeholderOpen, setIsAddStakeholderOpen] = useState(false)

  return (
    <section className="stakeholders-page">

      <div className="page-header">

        <div>
          <h1>Stakeholders</h1>
          <p>Manage customers, suppliers and business partners</p>
        </div>

        <button
          type="button"
          className="create-ticket-button"
          onClick={() => setIsAddStakeholderOpen(true)}
        >
          <span>+</span>
          <span>Add Stakeholder</span>
        </button>

      </div>

      <div className="stakeholders-summary">

        <div className="stakeholders-summary-card">
          <span>Total Stakeholders</span>
          <strong>36</strong>
        </div>

        <div className="stakeholders-summary-card">
          <span>Customers</span>
          <strong>18</strong>
        </div>

        <div className="stakeholders-summary-card">
          <span>Suppliers</span>
          <strong>10</strong>
        </div>

        <div className="stakeholders-summary-card">
          <span>Other</span>
          <strong>8</strong>
        </div>

      </div>

      <div className="stakeholders-toolbar">

        <input
          type="text"
          placeholder="Search stakeholders..."
        />

        <select>
          <option value="">All Types</option>
          <option value="Customer">Customer</option>
          <option value="Supplier">Supplier</option>
          <option value="Company">Company</option>
          <option value="Distributor">Distributor</option>
          <option value="Other">Other</option>
        </select>

      </div>

      <div className="stakeholders-table-container">

        <table>

          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            <tr>
              <td>01</td>
              <td>ABC Company</td>
              <td>Customer</td>
              <td>...</td>
            </tr>

            <tr>
              <td>02</td>
              <td>XYZ Supplies</td>
              <td>Supplier</td>
              <td>...</td>
            </tr>

            <tr>
              <td>03</td>
              <td>FleetFlow Logistics</td>
              <td>Company</td>
              <td>...</td>
            </tr>

            <tr>
              <td>04</td>
              <td>Delta Distributor</td>
              <td>Distributor</td>
              <td>...</td>
            </tr>

          </tbody>

        </table>

      </div>

      {isAddStakeholderOpen && (
        <AddStakeholderModal
          onClose={() => setIsAddStakeholderOpen(false)}
        />
      )}

    </section>
  )
}

export default Stakeholders