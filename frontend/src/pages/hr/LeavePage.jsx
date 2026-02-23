import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { useApp } from '../../hooks/useApp'
import { getAllLeaves } from '../../services/leaveService'

function LeavePage() {
  const { employees } = useApp()
  const [leaveRequests, setLeaveRequests] = useState([])

  const employeesByEmployeeId = useMemo(
    () =>
      employees.reduce((acc, employee) => {
        if (employee.id != null) {
          acc[String(employee.id)] = employee
        }
        if (employee.employeeId != null) {
          acc[String(employee.employeeId)] = employee
        }
        return acc
      }, {}),
    [employees]
  )

  useEffect(() => {
    const loadLeaves = async () => {
      try {
        const rows = await getAllLeaves()
        const normalized = (rows || []).map((item) => {
          const matchedEmployee = employeesByEmployeeId[String(item.employeeId)]
          const startDate = item.fromDate || ''
          const endDate = item.toDate || ''
          const days = startDate && endDate
            ? Math.max(1, Math.round((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1)
            : 0

          return {
            id: item.id,
            employeeName: matchedEmployee?.name || item.employeeId || 'Unknown Employee',
            type: item.leaveType || '-',
            startDate,
            endDate,
            days,
            status: item.status || 'PENDING'
          }
        })
        setLeaveRequests(normalized)
      } catch {
        setLeaveRequests([])
      }
    }

    loadLeaves()
  }, [employeesByEmployeeId])

  const columns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'startDate', label: 'Start', sortable: true },
    { key: 'endDate', label: 'End', sortable: true },
    { key: 'days', label: 'Days', sortable: true },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <span className={`dash-badge dash-badge-${String(value).toLowerCase()}`}>{value}</span>
    }
  ]

  return (
    <DashboardLayout selectedPlan="hr">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Leave</h1>
          <p className="dash-page-subtitle">Track and approve employee time off</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Leave Requests</h3>
          <ExportButtons />
        </div>
        <DataTable columns={columns} data={leaveRequests} searchable pageSize={6} />
      </div>
    </DashboardLayout>
  )
}

export default LeavePage

