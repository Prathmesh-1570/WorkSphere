import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { getHolidays } from '../../services/holidayService'
import '../../styles/employee-holiday-page.css'

function HolidayCalendarPage() {
  const [holidays, setHolidays] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHolidays()
  }, [])

  const loadHolidays = async () => {
    try {
      const authRaw = localStorage.getItem('worksphere_auth_data') || sessionStorage.getItem('worksphere_auth_session')
      const authParsed = authRaw ? JSON.parse(authRaw) : null
      const companyId = authParsed?.user?.companyId || 'default-company'

      const data = await getHolidays(companyId)
      setHolidays(Array.isArray(data) ? data.sort((a, b) => new Date(a.date) - new Date(b.date)) : [])
    } catch (error) {
      console.error('Failed to load holidays:', error)
      setHolidays([])
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'name', label: 'Holiday', sortable: true }
  ]

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="employee-holiday-container">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Holiday Calendar</h1>
          <p className="dash-page-subtitle">View company holidays and upcoming days off</p>
        </div>
        <div className="dash-card holiday-card-modern">
          <h3 className="dash-card-title">Company Holiday List & Upcoming Holidays</h3>
          {loading ? (
            <p className="loading-text">Loading holidays...</p>
          ) : holidays.length > 0 ? (
            <DataTable columns={columns} data={holidays} searchable={false} pageSize={12} />
          ) : (
            <p className="no-holidays-text">No holidays scheduled yet. Check back soon!</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default HolidayCalendarPage
