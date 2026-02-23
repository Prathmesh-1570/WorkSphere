import { jsPDF } from 'jspdf'

const toCsv = (rows) => {
  if (!rows.length) {
    return ''
  }

  const headers = Object.keys(rows[0])
  const lines = rows.map((row) => headers.map((key) => JSON.stringify(row[key] ?? '')).join(','))
  return [headers.join(','), ...lines].join('\n')
}

export const exportCsvReport = async (rows, fileName = 'worksphere-report.csv') => {
  const csv = toCsv(rows)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', fileName)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  return Promise.resolve({ success: true })
}

export const exportPdfReport = async (rows = [], fileName = 'worksphere-report.pdf', title = 'WorkSphere Report') => {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 14
  const lineHeight = 7

  doc.setFontSize(16)
  doc.text(title, margin, 18)
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Generated: ${new Date().toLocaleString()}`, margin, 25)
  doc.setTextColor(0)

  const safeRows = Array.isArray(rows) ? rows : []
  if (!safeRows.length) {
    doc.setFontSize(11)
    doc.text('No data available for this report.', margin, 36)
    doc.save(fileName)
    return Promise.resolve({ success: true })
  }

  const columns = Object.keys(safeRows[0])
  let y = 36

  doc.setFontSize(10)
  doc.setFont(undefined, 'bold')
  doc.text(columns.join('  |  '), margin, y)
  doc.setFont(undefined, 'normal')
  y += lineHeight

  safeRows.forEach((row) => {
    const line = columns
      .map((column) => String(row[column] ?? ''))
      .join('  |  ')

    const wrapped = doc.splitTextToSize(line, pageWidth - margin * 2)
    wrapped.forEach((part) => {
      if (y > 280) {
        doc.addPage()
        y = 20
      }
      doc.text(part, margin, y)
      y += lineHeight
    })
  })

  doc.save(fileName)
  return Promise.resolve({ success: true })
}
