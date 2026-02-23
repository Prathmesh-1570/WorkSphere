import { getAdminEmployees, getPayrollReport, getPerformanceData, getAttendanceReport } from './adminService'
import { getSchedules } from './scheduleService'

const resolveCompanyId = () => {
  const raw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
  if (!raw) return 'default-company'
  try {
    const parsed = JSON.parse(raw)
    return parsed?.user?.companyId || 'default-company'
  } catch {
    return 'default-company'
  }
}

export const dashboardService = {
  async getOverview() {
    const companyId = resolveCompanyId()
    const [employees, shifts, payrollData, performanceData, attendanceData] = await Promise.all([
      getAdminEmployees(companyId),
      getSchedules(),
      getPayrollReport(companyId),
      getPerformanceData(companyId),
      getAttendanceReport(companyId)
    ])

    return {
      employees,
      shifts,
      payrollData,
      activities: attendanceData || [],
      performanceData,
      departments: [],
    }
  },

  async getEmployees() {
    return this.getOverview().then((overview) => overview.employees)
  },

  async getShifts() {
    return this.getOverview().then((overview) => overview.shifts)
  },

  async getPayroll() {
    return this.getOverview().then((overview) => overview.payrollData)
  },
}
