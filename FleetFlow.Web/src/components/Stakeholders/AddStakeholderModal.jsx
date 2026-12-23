function AddStakeholderModal({ onClose }) {
  return (
    <div className="modal-overlay">

      <div className="create-ticket-modal">

        <div className="modal-header">

          <div>
            <h2>Add Stakeholder</h2>
            <p>Add a new customer, supplier or business partner</p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
          >
            ×
          </button>

        </div>

        <form className="create-ticket-form">

          <div className="form-group">

            <label htmlFor="stakeholder-name">
              Name
            </label>

            <input
              id="stakeholder-name"
              type="text"
              placeholder="Enter stakeholder name"
            />

          </div>

          <div className="form-group">

            <label htmlFor="stakeholder-type">
              Type
            </label>

            <select id="stakeholder-type">

              <option value="Customer">
                Customer
              </option>

              <option value="Supplier">
                Supplier
              </option>

              <option value="Company">
                Company
              </option>

              <option value="Distributor">
                Distributor
              </option>

              <option value="Other">
                Other
              </option>

            </select>

          </div>

          <div className="modal-actions">

            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-ticket-button"
            >
              Add Stakeholder
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

export default AddStakeholderModal