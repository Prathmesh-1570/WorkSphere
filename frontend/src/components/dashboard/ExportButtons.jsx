import { FiDownload, FiFileText, FiFile } from 'react-icons/fi'
import { exportCsvReport, exportPdfReport } from '../../services/reportService'

function ExportButtons({ onExport, data = [], fileBaseName = 'worksphere-report', title = 'WorkSphere Report' }) {
  const handleExport = async (format) => {
    if (format === 'csv') {
      await exportCsvReport(data, `${fileBaseName}.csv`)
    }

    if (format === 'pdf') {
      await exportPdfReport(data, `${fileBaseName}.pdf`, title)
    }

    if (onExport) {
      onExport(format)
    }
  }

  return (
    <div className="dash-export-buttons">
      <button
        className="dash-export-btn"
        onClick={() => handleExport('csv')}
      >
        <FiFileText />
        <span>Export Excel</span>
      </button>
      <button
        className="dash-export-btn"
        onClick={() => handleExport('pdf')}
      >
        <FiFile />
        <span>Export PDF</span>
      </button>
    </div>
  )
}

export default ExportButtons
