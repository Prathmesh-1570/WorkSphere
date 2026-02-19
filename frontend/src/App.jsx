import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/common/ProtectedRoute'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/dashboard/Dashboard'
import UserList from './pages/users/UserList'
import UserForm from './pages/users/UserForm'
import DepartmentPage from './pages/departments/DepartmentPage'
import RequestList from './pages/requests/RequestList'
import RequestForm from './pages/requests/RequestForm'
import AssignmentPage from './pages/assignments/AssignmentPage'
import NotificationPage from './pages/notifications/NotificationPage'
import ReportsPage from './pages/reports/ReportsPage'
import Settings from './pages/settings/Settings'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<UserList />} />
        <Route path="users/new" element={<UserForm />} />
        <Route path="users/:id/edit" element={<UserForm />} />
        <Route path="departments" element={<DepartmentPage />} />
        <Route path="requests" element={<RequestList />} />
        <Route path="requests/new" element={<RequestForm />} />
        <Route path="requests/:id/edit" element={<RequestForm />} />
        <Route path="assignments" element={<AssignmentPage />} />
        <Route path="notifications" element={<NotificationPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
