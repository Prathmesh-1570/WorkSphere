import { useMemo } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { useApp } from '../../hooks/useApp'

function RecruitmentPage() {
  const { requests, employees } = useApp()

  const applicants = useMemo(() => {
    const employeesById = employees.reduce((acc, employee) => {
      if (employee.id != null) {
        acc[String(employee.id)] = employee
      }
      return acc
    }, {})

    return requests
      .filter((request) => {
        const type = String(request.type || '').toLowerCase()
        const title = String(request.title || '').toLowerCase()
        return type.includes('recruit') || type.includes('hiring') || title.includes('recruit') || title.includes('hiring')
      })
      .map((request) => {
        const employee = employeesById[String(request.employeeId)]
        return {
          id: request.id,
          name: employee?.name || request.requestedBy || 'Candidate',
          position: request.title || request.type || '-',
          department: employee?.department || request.department || '-',
          experience: request.experience || '-',
          appliedDate: request.createdAt ? String(request.createdAt).slice(0, 10) : '-',
          status: request.status || 'Pending'
        }
      })
  }, [employees, requests])

  const columns = [
    { key: 'name', label: 'Candidate', sortable: true },
    { key: 'position', label: 'Position', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'experience', label: 'Experience', sortable: false },
    { key: 'appliedDate', label: 'Applied', sortable: true },
    {
      key: 'status',
      label: 'Stage',
      sortable: true,
      render: (value) => <span className={`dash-badge dash-badge-${String(value).toLowerCase()}`}>{value}</span>
    }
  ]

  return (
    <DashboardLayout selectedPlan="hr">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Recruitment</h1>
          <p className="dash-page-subtitle">Hiring pipeline and applicant tracking</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header">
          <h3 className="dash-card-title">Hiring Pipeline</h3>
          <ExportButtons />
        </div>
        <DataTable columns={columns} data={applicants} searchable pageSize={6} />
      </div>
    </DashboardLayout>
  )
}

export default RecruitmentPage

