import api from './api'

export const getCompanyDocuments = async () => {
  const response = await api.get('/portal/documents/company')
  return response.data
}

export const getMyDocuments = async () => {
  const response = await api.get('/portal/documents/my-documents')
  return response.data
}

export const uploadDocument = async (documentData) => {
  const response = await api.post('/portal/documents/upload', documentData)
  return response.data
}

export const deleteDocument = async (id) => {
  const response = await api.delete(`/portal/documents/${id}`)
  return response.data
}
