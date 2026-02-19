import { useEffect, useState } from 'react'
import { usersApi } from '../../services/api'

function UsersPage() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ fullName: '', email: '', employeeCode: '', departmentId: '' })

  const loadUsers = async () => {
    try {
      const response = await usersApi.getUsers()
      setUsers(response.data)
    } catch {
      setUsers([])
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      await usersApi.createUser(form)
      setForm({ fullName: '', email: '', employeeCode: '', departmentId: '' })
      loadUsers()
    } catch {
      const fallback = { ...form, id: Math.random().toString(36).slice(2) }
      setUsers((previous) => [fallback, ...previous])
      setForm({ fullName: '', email: '', employeeCode: '', departmentId: '' })
    }
  }

  return (
    <section className="two-col-layout">
      <div className="panel">
        <div className="panel__header">
          <h3>Employee List</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Employee Code</th>
                <th>Department</th>
              </tr>
            </thead>
            <tbody>
              {users.length ? (
                users.map((user) => (
                  <tr key={user.id || user.email}>
                    <td>{user.fullName}</td>
                    <td>{user.email}</td>
                    <td>{user.employeeCode}</td>
                    <td>{user.departmentId || 'N/A'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No employees found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel__header">
          <h3>Add Employee</h3>
        </div>
        <form className="form-stack" onSubmit={handleSubmit}>
          <input name="fullName" placeholder="Full Name" value={form.fullName} onChange={handleChange} required />
          <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
          <input name="employeeCode" placeholder="Employee Code" value={form.employeeCode} onChange={handleChange} required />
          <input name="departmentId" placeholder="Department ID" value={form.departmentId} onChange={handleChange} />
          <button className="btn btn--primary" type="submit">
            Add Employee
          </button>
        </form>
      </div>
    </section>
  )
}

export default UsersPage
