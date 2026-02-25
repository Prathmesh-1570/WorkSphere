import { Navigate, Route, Routes, Outlet } from 'react-router-dom'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/common/ProtectedRoute'
import PlanRoute from './components/common/PlanRoute'
import RoleRoute from './components/common/RoleRoute'
import DashIndexRedirect from './components/common/DashIndexRedirect'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import LandingPage from './pages/landing/LandingPage'
import Dashboard from './pages/dashboard/Dashboard'
import AdminDashboard from './pages/dashboard/AdminDashboard'
import EmployeeDashboard from './pages/dashboard/EmployeeDashboard'
import ManagerDashboard from './pages/dashboard/ManagerDashboard'
import ManagerTeamPage from './pages/manager/ManagerTeamPage'
import ManagerAttendancePage from './pages/manager/ManagerAttendancePage'
import ManagerLeaveApprovalsPage from './pages/manager/ManagerLeaveApprovalsPage'
import ManagerTasksPage from './pages/manager/ManagerTasksPage'
import ManagerRequestsPage from './pages/manager/ManagerRequestsPage'
import ManagerPerformancePage from './pages/manager/ManagerPerformancePage'
import ManagerPayrollPage from './pages/manager/ManagerPayrollPage'
import ManagerReportsPage from './pages/manager/ManagerReportsPage'
import ManagerAnnouncementsPage from './pages/manager/ManagerAnnouncementsPage'
import ManagerMessagesPage from './pages/manager/ManagerMessagesPage'
import ManagerSettingsPage from './pages/manager/ManagerSettingsPage'
import ManagerProfilePage from './pages/manager/ManagerProfilePage'
import AdminEmployeesPage from './pages/admin/AdminEmployeesPage'
import AdminManagersPage from './pages/admin/AdminManagersPage'
import AdminDepartmentsPage from './pages/admin/AdminDepartmentsPage'
import AdminAttendancePage from './pages/admin/AdminAttendancePage'
import AdminLeavePage from './pages/admin/AdminLeavePage'
import AdminHolidayPage from './pages/admin/AdminHolidayPage'
import AdminPayrollPage from './pages/admin/AdminPayrollPage'
import AdminTasksPage from './pages/admin/AdminTasksPage'
import AdminRequestsPage from './pages/admin/AdminRequestsPage'
import AdminPerformancePage from './pages/admin/AdminPerformancePage'
import AdminReportsPage from './pages/admin/AdminReportsPage'
import AdminAnnouncementsPage from './pages/admin/AdminAnnouncementsPage'
import AdminMessagesPage from './pages/admin/AdminMessagesPage'
import AdminSubscriptionPage from './pages/admin/AdminSubscriptionPage'
import AdminCompanySettingsPage from './pages/admin/AdminCompanySettingsPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import AdminProfilePage from './pages/admin/AdminProfilePage'
import MyProfilePage from './pages/employee/MyProfilePage'
import EmployeeAttendancePage from './pages/employee/AttendancePage'
import EmployeeLeavePage from './pages/employee/LeavePage'
import EmployeePayrollPage from './pages/employee/PayrollPage'
import EmployeePerformancePage from './pages/employee/PerformancePage'
import EmployeeTasksPage from './pages/employee/TasksPage'
import EmployeeRequestsPage from './pages/employee/RequestsPage'
import EmployeeAnnouncementsPage from './pages/employee/AnnouncementsPage'
import EmployeeMessagesPage from './pages/employee/EmployeeMessagesPage'
import EmployeeHolidayCalendarPage from './pages/employee/HolidayCalendarPage'
import AllInOneDashboard from './pages/dashboard/AllInOneDashboard'
import SchedulingDashboard from './pages/dashboard/SchedulingDashboard'
import PayrollDashboard from './pages/dashboard/PayrollDashboard'
import HRDashboard from './pages/dashboard/HRDashboard'
import DashboardReportsPage from './pages/dashboard/ReportsPage'
import EmployeesDashboard from './pages/dashboard/EmployeesDashboard'
import SettingsDashboard from './pages/dashboard/SettingsDashboard'
import AnalyticsPage from './pages/analytics/AnalyticsPage'
import ScheduleCalendarPage from './pages/scheduling/ScheduleCalendarPage'
import ShiftsPage from './pages/scheduling/ShiftsPage'
import AvailabilityPage from './pages/scheduling/AvailabilityPage'
import ShiftRosterPage from './pages/scheduling/ShiftRosterPage'
import PayrollRunsPage from './pages/payroll/PayrollRunsPage'
import ApprovalsPage from './pages/payroll/ApprovalsPage'
import EmployeeSalariesPage from './pages/payroll/EmployeeSalariesPage'
import TaxesPage from './pages/payroll/TaxesPage'
import PayslipsPage from './pages/payroll/PayslipsPage'
import AttendancePage from './pages/hr/AttendancePage'
import LeavePage from './pages/hr/LeavePage'
import RecruitmentPage from './pages/hr/RecruitmentPage'
import PerformancePage from './pages/hr/PerformancePage'
import OnboardingPage from './pages/onboarding/OnboardingPage'
import EmployeeList from './pages/employees/EmployeeList'
import EmployeeForm from './pages/employees/EmployeeForm'
import DepartmentPage from './pages/departments/DepartmentPage'
import RequestList from './pages/requests/RequestList'
import RequestForm from './pages/requests/RequestForm'
import AssignmentPage from './pages/assignments/AssignmentPage'
import SchedulePage from './pages/scheduling/SchedulePage'
import NotificationPage from './pages/notifications/NotificationPage'
import AppReportsPage from './pages/reports/ReportsPage'
import Settings from './pages/settings/Settings'
import { DASH_MODULES } from './utils/plan'
import { ROLE_IDS } from './utils/role'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute allowBeforeOnboarding>
            <OnboardingPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="employees" element={<EmployeeList />} />
        <Route path="employees/new" element={<EmployeeForm />} />
        <Route path="employees/:id/edit" element={<EmployeeForm />} />
        <Route path="users" element={<Navigate to="/employees" replace />} />
        <Route path="users/new" element={<Navigate to="/employees/new" replace />} />
        <Route path="users/:id/edit" element={<Navigate to="/employees" replace />} />
        <Route path="departments" element={<DepartmentPage />} />
        <Route path="requests" element={<RequestList />} />
        <Route path="requests/new" element={<RequestForm />} />
        <Route path="requests/:id/edit" element={<RequestForm />} />
        <Route path="assignments" element={<AssignmentPage />} />
        <Route path="scheduling" element={<SchedulePage />} />
        <Route path="notifications" element={<NotificationPage />} />
        <Route path="reports" element={<AppReportsPage />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="/dash"
        element={
          <ProtectedRoute>
            <Outlet />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashIndexRedirect />} />
        <Route
          path="admin"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="admin/employees"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminEmployeesPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/managers"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminManagersPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/departments"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminDepartmentsPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/attendance"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminAttendancePage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/leave"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminLeavePage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/holidays"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminHolidayPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/shift-roster"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <ShiftRosterPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/payroll"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminPayrollPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/tasks"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminTasksPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/requests"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminRequestsPage />
            </RoleRoute>
          }
        />
        <Route path="admin/documents" element={<Navigate to="/dash/admin" replace />} />
        <Route
          path="admin/performance"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminPerformancePage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/reports"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminReportsPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/announcements"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminAnnouncementsPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/messages"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminMessagesPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/notifications"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <NotificationPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/subscription"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminSubscriptionPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/company-settings"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminCompanySettingsPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/settings"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminSettingsPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/profile"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.ADMIN]}>
              <AdminProfilePage />
            </RoleRoute>
          }
        />
        <Route
          path="manager"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="manager/team"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerTeamPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/attendance"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerAttendancePage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/leave"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerLeaveApprovalsPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/shift-roster"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ShiftRosterPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/tasks"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerTasksPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/requests"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerRequestsPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/performance"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerPerformancePage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/payroll"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerPayrollPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/reports"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerReportsPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/announcements"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerAnnouncementsPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/messages"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerMessagesPage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/notifications"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <NotificationPage />
            </RoleRoute>
          }
        />
        <Route path="manager/documents" element={<Navigate to="/dash/manager" replace />} />
        <Route
          path="manager/profile"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerProfilePage />
            </RoleRoute>
          }
        />
        <Route
          path="manager/settings"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.MANAGER]}>
              <ManagerSettingsPage />
            </RoleRoute>
          }
        />
        <Route
          path="employee"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeeDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="employee/profile"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <MyProfilePage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/attendance"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeeAttendancePage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/leave"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeeLeavePage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/shift-roster"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <ShiftRosterPage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/payroll"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeePayrollPage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/performance"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeePerformancePage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/tasks"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeeTasksPage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/requests"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeeRequestsPage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/announcements"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeeAnnouncementsPage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/messages"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeeMessagesPage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/notifications"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <NotificationPage />
            </RoleRoute>
          }
        />
        <Route
          path="employee/holidays"
          element={
            <RoleRoute allowedRoles={[ROLE_IDS.EMPLOYEE]}>
              <EmployeeHolidayCalendarPage />
            </RoleRoute>
          }
        />
        <Route
          path="overview"
          element={
            <PlanRoute moduleId={DASH_MODULES.OVERVIEW} moduleLabel="Overview">
              <AllInOneDashboard />
            </PlanRoute>
          }
        />

        <Route
          path="scheduling"
          element={
            <PlanRoute moduleId={DASH_MODULES.SCHEDULING_DASHBOARD} moduleLabel="Scheduling dashboard">
              <SchedulingDashboard />
            </PlanRoute>
          }
        />
        <Route
          path="scheduling/calendar"
          element={
            <PlanRoute moduleId={DASH_MODULES.SCHEDULE_CALENDAR} moduleLabel="Schedule calendar">
              <ScheduleCalendarPage />
            </PlanRoute>
          }
        />
        <Route
          path="scheduling/shifts"
          element={
            <PlanRoute moduleId={DASH_MODULES.SHIFTS} moduleLabel="Shift management">
              <ShiftsPage />
            </PlanRoute>
          }
        />
        <Route
          path="scheduling/availability"
          element={
            <PlanRoute moduleId={DASH_MODULES.AVAILABILITY} moduleLabel="Availability">
              <AvailabilityPage />
            </PlanRoute>
          }
        />

        <Route
          path="payroll"
          element={
            <PlanRoute moduleId={DASH_MODULES.PAYROLL_DASHBOARD} moduleLabel="Payroll dashboard">
              <PayrollDashboard />
            </PlanRoute>
          }
        />
        <Route
          path="payroll/runs"
          element={
            <PlanRoute moduleId={DASH_MODULES.PAYROLL_RUNS} moduleLabel="Payroll runs">
              <PayrollRunsPage />
            </PlanRoute>
          }
        />
        <Route
          path="payroll/approvals"
          element={
            <PlanRoute moduleId={DASH_MODULES.APPROVALS} moduleLabel="Approvals">
              <ApprovalsPage />
            </PlanRoute>
          }
        />
        <Route
          path="payroll/salaries"
          element={
            <PlanRoute moduleId={DASH_MODULES.EMPLOYEE_SALARY} moduleLabel="Employees salary">
              <EmployeeSalariesPage />
            </PlanRoute>
          }
        />
        <Route
          path="payroll/payslips"
          element={
            <PlanRoute moduleId={DASH_MODULES.PAYSLIPS} moduleLabel="Payslips">
              <PayslipsPage />
            </PlanRoute>
          }
        />
        <Route
          path="payroll/taxes"
          element={
            <PlanRoute moduleId={DASH_MODULES.TAXES} moduleLabel="Taxes">
              <TaxesPage />
            </PlanRoute>
          }
        />

        <Route
          path="hr"
          element={
            <PlanRoute moduleId={DASH_MODULES.HR_DASHBOARD} moduleLabel="HR dashboard">
              <HRDashboard />
            </PlanRoute>
          }
        />
        <Route
          path="hr/attendance"
          element={
            <PlanRoute moduleId={DASH_MODULES.ATTENDANCE} moduleLabel="Attendance">
              <AttendancePage />
            </PlanRoute>
          }
        />
        <Route
          path="hr/leave"
          element={
            <PlanRoute moduleId={DASH_MODULES.LEAVE} moduleLabel="Leave tracker">
              <LeavePage />
            </PlanRoute>
          }
        />
        <Route
          path="hr/recruitment"
          element={
            <PlanRoute moduleId={DASH_MODULES.RECRUITMENT} moduleLabel="Recruitment">
              <RecruitmentPage />
            </PlanRoute>
          }
        />
        <Route
          path="hr/performance"
          element={
            <PlanRoute moduleId={DASH_MODULES.PERFORMANCE} moduleLabel="Performance">
              <PerformancePage />
            </PlanRoute>
          }
        />

        <Route
          path="employees"
          element={
            <PlanRoute moduleId={DASH_MODULES.EMPLOYEES} moduleLabel="Employees">
              <EmployeesDashboard />
            </PlanRoute>
          }
        />
        <Route
          path="reports"
          element={
            <PlanRoute moduleId={DASH_MODULES.REPORTS} moduleLabel="Reports">
              <DashboardReportsPage />
            </PlanRoute>
          }
        />
        <Route
          path="analytics"
          element={
            <PlanRoute moduleId={DASH_MODULES.ANALYTICS} moduleLabel="Analytics">
              <AnalyticsPage />
            </PlanRoute>
          }
        />
        <Route
          path="settings"
          element={
            <PlanRoute moduleId={DASH_MODULES.SETTINGS} moduleLabel="Settings">
              <SettingsDashboard />
            </PlanRoute>
          }
        />
      </Route>

      <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/employees" element={<Navigate to="/app/employees" replace />} />
      <Route path="/departments" element={<Navigate to="/app/departments" replace />} />
      <Route path="/requests" element={<Navigate to="/app/requests" replace />} />
      <Route path="/assignments" element={<Navigate to="/app/assignments" replace />} />
      <Route path="/scheduling" element={<Navigate to="/app/scheduling" replace />} />
      <Route path="/notifications" element={<Navigate to="/app/notifications" replace />} />
      <Route path="/reports" element={<Navigate to="/app/reports" replace />} />
      <Route path="/settings" element={<Navigate to="/app/settings" replace />} />
      <Route path="/dashboards" element={<Navigate to="/dash/overview" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
