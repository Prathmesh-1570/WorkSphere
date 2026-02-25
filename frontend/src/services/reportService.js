import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

const normalizeCellValue = (value) => {
  if (value === null || value === undefined) {
    return ''
  }

  if (value instanceof Date) {
    return value.toISOString()
  }

  if (typeof value === 'object') {
    return JSON.stringify(value)
  }

  return value
}

const normalizeRows = (rows) => {
  if (!Array.isArray(rows)) {
    return []
  }

  return rows.map((row) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      return { value: normalizeCellValue(row) }
    }

    return Object.entries(row).reduce((acc, [key, value]) => {
      acc[key] = normalizeCellValue(value)
      return acc
    }, {})
  })
}

const sanitizeSheetName = (name = 'Report') => {
  return String(name).replace(/[\\/?*\[\]:]/g, '').slice(0, 31) || 'Report'
}

const toCsv = (rows) => {
  const safeRows = normalizeRows(rows)
  if (!safeRows.length) {
    return ''
  }

  const headers = Object.keys(safeRows[0])
  const lines = safeRows.map((row) => headers.map((key) => JSON.stringify(row[key] ?? '')).join(','))
  return [headers.join(','), ...lines].join('\n')
}

const toWorkbook = (data, fallbackSheetName = 'Report') => {
  const workbook = XLSX.utils.book_new()

  if (Array.isArray(data)) {
    const rows = normalizeRows(data)
    const sheet = rows.length ? XLSX.utils.json_to_sheet(rows) : XLSX.utils.aoa_to_sheet([['No data available']])
    XLSX.utils.book_append_sheet(workbook, sheet, sanitizeSheetName(fallbackSheetName))
    return workbook
  }

  if (data && typeof data === 'object') {
    const entries = Object.entries(data)
    if (!entries.length) {
      const sheet = XLSX.utils.aoa_to_sheet([['No data available']])
      XLSX.utils.book_append_sheet(workbook, sheet, sanitizeSheetName(fallbackSheetName))
      return workbook
    }

    entries.forEach(([sheetName, rows]) => {
      const safeRows = normalizeRows(rows)
      const sheet = safeRows.length ? XLSX.utils.json_to_sheet(safeRows) : XLSX.utils.aoa_to_sheet([['No data available']])
      XLSX.utils.book_append_sheet(workbook, sheet, sanitizeSheetName(sheetName))
    })

    return workbook
  }

  const sheet = XLSX.utils.aoa_to_sheet([['No data available']])
  XLSX.utils.book_append_sheet(workbook, sheet, sanitizeSheetName(fallbackSheetName))
  return workbook
}

const normalizeExcelFileName = (fileName = 'worksphere-report.xlsx') => {
  if (fileName.endsWith('.xlsx.csv')) {
    return fileName.replace('.xlsx.csv', '.xlsx')
  }

  if (fileName.endsWith('.csv')) {
    return fileName
  }

  if (fileName.endsWith('.xlsx')) {
    return fileName
  }

  return `${fileName}.xlsx`
}

export const exportCsvReport = async (rows, fileName = 'worksphere-report.xlsx', options = {}) => {
  const normalizedFileName = normalizeExcelFileName(fileName)

  if (normalizedFileName.endsWith('.csv')) {
    const csv = toCsv(rows)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', normalizedFileName)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    return Promise.resolve({ success: true })
  }

  const workbook = toWorkbook(rows, options.sheetName || 'Report')
  XLSX.writeFile(workbook, normalizedFileName)
  return Promise.resolve({ success: true })
}

const mapColumns = (rows, columns) => {
  if (Array.isArray(columns) && columns.length) {
    return columns.map((column) => {
      if (typeof column === 'string') {
        return { header: column, key: column }
      }
      return { header: column.header || column.key, key: column.key }
    })
  }

  if (!rows.length) {
    return []
  }

  return Object.keys(rows[0]).map((key) => ({ header: key, key }))
}

const tableRows = (rows, columnDefs) => {
  return rows.map((row) => columnDefs.map((column) => String(row[column.key] ?? '')))
}

const addTableSection = (doc, heading, rows, columns, startY) => {
  let y = startY

  if (heading) {
    doc.setFontSize(12)
    doc.setFont(undefined, 'bold')
    doc.text(heading, 14, y)
    doc.setFont(undefined, 'normal')
    y += 6
  }

  const safeRows = normalizeRows(rows)
  const columnDefs = mapColumns(safeRows, columns)

  if (!safeRows.length || !columnDefs.length) {
    doc.setFontSize(10)
    doc.text('No data available for this section.', 14, y + 4)
    return y + 12
  }

  autoTable(doc, {
    startY: y,
    head: [columnDefs.map((column) => column.header)],
    body: tableRows(safeRows, columnDefs),
    styles: { fontSize: 9, cellPadding: 2.5 },
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  })

  return (doc.lastAutoTable?.finalY || y) + 10
}

export const exportPdfReport = async (rows = [], fileName = 'worksphere-report.pdf', title = 'WorkSphere Report', options = {}) => {
  const doc = new jsPDF()

  doc.setFontSize(16)
  doc.text(title, 14, 18)
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 25)
  doc.setTextColor(0)

  let y = 34
  const sections = Array.isArray(options.sections) ? options.sections : []

  if (sections.length) {
    sections.forEach((section) => {
      const nextY = addTableSection(doc, section?.heading || '', section?.rows || [], section?.columns, y)
      if (nextY > 270) {
        doc.addPage()
        y = 20
      } else {
        y = nextY
      }
    })
  } else {
    addTableSection(doc, '', rows, options.columns, y)
  }

  doc.save(fileName)
  return Promise.resolve({ success: true })
}
