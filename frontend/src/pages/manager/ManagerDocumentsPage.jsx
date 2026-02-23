import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DataTable from '../../components/dashboard/DataTable'
import { getManagerDocuments } from '../../services/managerService'

function ManagerDocumentsPage() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    try {
      setLoading(true)
      const data = await getManagerDocuments()
      setDocuments(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load documents:', err)
      setDocuments([])
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { key: 'employeeId', label: 'Employee ID', sortable: true },
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'documentName', label: 'Document', sortable: true },
    { key: 'documentType', label: 'Type', sortable: true },
    { key: 'uploadedDate', label: 'Uploaded', sortable: true }
  ]

  if (loading) {
    return (
      <DashboardLayout selectedPlan="all-in-one">
        <div className="dash-page-header">
          <h1 className="dash-page-title">Document Access</h1>
        </div>
        <div className="dash-card">
          <p>Loading documents...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Document Access</h1>
          <p className="dash-page-subtitle">View employee documents and upload to employee profile when permission is allowed</p>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-header"><h3 className="dash-card-title">Team Documents</h3></div>
        <DataTable columns={columns} data={documents} searchable pageSize={10} />
      </div>

      <div className="dash-card">
        <p>Secure document access and upload features are managed by the system administrator.</p>
      </div>
    </DashboardLayout>
  )
}

export default ManagerDocumentsPage
