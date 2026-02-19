function SettingsPage() {
  return (
    <section className="two-col-layout">
      <div className="panel">
        <div className="panel__header">
          <h3>Profile Settings</h3>
        </div>
        <form className="form-stack">
          <input defaultValue="Admin User" placeholder="Full Name" />
          <input defaultValue="admin@worksphere.com" placeholder="Email" />
          <input defaultValue="Operations" placeholder="Department" />
          <button type="button" className="btn btn--primary">
            Save Profile
          </button>
        </form>
      </div>

      <div className="panel">
        <div className="panel__header">
          <h3>Roles & Permissions</h3>
        </div>
        <p className="muted-text">
          Role and permission management will be connected with backend authorization module in a future phase.
        </p>
        <div className="permission-placeholder">
          <span>ADMIN</span>
          <span>MANAGER</span>
          <span>EMPLOYEE</span>
        </div>
      </div>
    </section>
  )
}

export default SettingsPage
