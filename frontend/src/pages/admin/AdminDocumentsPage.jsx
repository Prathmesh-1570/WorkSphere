import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import { getAdminDocuments, uploadDocument } from '../../services/adminService'
import { useAuth } from '../../hooks/useAuth'

export default function AdminDocumentsPage() {
  const { auth } = useAuth()
  const companyId = auth?.user?.companyId || auth?.user?.companyCode || 'CORP-001'
  const [documents, setDocuments] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [filterCategory, setFilterCategory] = useState('All')
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    type: 'PDF',
    category: 'Policy'
  })

  useEffect(() => {
    let mounted = true
    const loadDocuments = async () => {
      try {
        const data = await getAdminDocuments(companyId)
        if (mounted) setDocuments(Array.isArray(data) ? data : [])
      } catch {
        if (mounted) setDocuments([])
      }
    }
    loadDocuments()
    return () => { mounted = false }
  }, [companyId])

  const filteredDocs = useMemo(() => {
    return documents.filter(doc =>
      filterCategory === 'All' || doc.category === filterCategory
    )
  }, [documents, filterCategory])

  const handleOpenModal = (doc = null) => {
    if (doc) {
      setFormData(doc)
      setEditingId(doc.id)
    } else {
      setFormData({ name: '', type: 'PDF', category: 'Policy' })
      setEditingId(null)
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormData({ name: '', type: 'PDF', category: 'Policy' })
    setEditingId(null)
  }

  const handleSave = async () => {
    if (!formData.name) return
    if (editingId) {
      setDocuments(documents.map(doc => doc.id === editingId ? { ...doc, ...formData } : doc))
    } else {
      try {
        const payload = new FormData()
        payload.append('name', formData.name)
        payload.append('type', formData.type)
        payload.append('category', formData.category)
        const created = await uploadDocument(companyId, payload)
        setDocuments([created || { companyId, id: `DOC-${Date.now()}`, ...formData }, ...documents])
      } catch {
        setDocuments([{ companyId, id: `DOC-${Date.now()}`, ...formData }, ...documents])
      }
    }
    handleCloseModal()
  }

  const handleDelete = (docId) => {
    if (window.confirm('Are you sure?')) {
      setDocuments(documents.filter(doc => doc.id !== docId))
    }
  }

  const categories = ['All', ...new Set(documents.map(d => d.category))]
  const getCategoryColor = (category) => {
    switch(category) {
      case 'Policy': return 'primary'
      case 'Template': return 'purple'
      case 'Contract': return 'danger'
      default: return 'secondary'
    }
  }

  return (
    <DashboardLayout selectedPlan="all-in-one">
      <div className="dash-page-header">
        <h1 className="dash-page-title">Document Management</h1>
        <p className="dash-page-subtitle">Manage company documents and templates</p>
      </div>

      <div className="dash-card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ padding: '10px 15px', borderRadius: '4px', border: '1px solid #ddd' }}>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button onClick={() => handleOpenModal()} style={{ padding: '10px 20px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
          {filteredDocs.map((doc, idx) => (
            <div key={idx} style={{ background: 'white', border: '2px solid #ddd', borderRadius: '8px', padding: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: '32px', marginBottom: '10px' }}>
                {doc.type === 'PDF' ? '📄' : doc.type === 'DOCX' ? '📋' : '📁'}
              </div>
              <h4 style={{ margin: '0 0 8px 0' }}>{doc.name}</h4>
              <Badge text={doc.category} type={getCategoryColor(doc.category)} />
              <p style={{ margin: '10px 0 0 0', fontSize: '12px', color: '#999' }}>{doc.type}</p>
              <div style={{ display: 'flex', gap: '4px', marginTop: '10px' }}>
                <button onClick={() => handleOpenModal(doc)} style={{ flex: 1, padding: '4px 8px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}>Edit</button>
                <button onClick={() => handleDelete(doc.id)} style={{ flex: 1, padding: '4px 8px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={handleCloseModal} title={editingId ? 'Edit Document' : 'Add Document'}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div><label style={{ fontWeight: 'bold' }}>Document Name</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }} /></div>
          <div><label style={{ fontWeight: 'bold' }}>File Type</label><select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}><option>PDF</option><option>DOCX</option><option>XLSX</option><option>Other</option></select></div>
          <div><label style={{ fontWeight: 'bold' }}>Category</label><select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}><option>Policy</option><option>Template</option><option>Contract</option><option>Other</option></select></div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handleSave} style={{ flex: 1, padding: '10px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
            <button onClick={handleCloseModal} style={{ flex: 1, padding: '10px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
