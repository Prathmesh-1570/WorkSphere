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
    </section>
  )
}

export default SettingsPage
