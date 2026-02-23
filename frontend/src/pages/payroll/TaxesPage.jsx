import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ChartCard from '../../components/dashboard/ChartCard'
import ExportButtons from '../../components/dashboard/ExportButtons'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#7c3aed', '#06b6d4', '#f59e0b', '#ef4444', '#10b981']

function TaxesPage() {
  const taxMix = [
    { name: 'Federal', value: 42 },
    { name: 'State', value: 18 },
    { name: 'FICA', value: 24 },
    { name: 'Benefits', value: 10 },
    { name: 'Other', value: 6 }
  ]

  return (
    <DashboardLayout selectedPlan="payroll">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Taxes</h1>
          <p className="dash-page-subtitle">Tax and deduction analysis (mock)</p>
        </div>
        <div className="dash-page-actions">
          <ExportButtons />
        </div>
      </div>

      <div className="dash-grid dash-grid-2">
        <ChartCard title="Tax Mix" subtitle="Estimated breakdown by category" actions={<ExportButtons />}>
          <ResponsiveContainer width="100%" height={360}>
            <PieChart>
              <Pie
                data={taxMix}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={110}
                dataKey="value"
              >
                {taxMix.map((entry, idx) => (
                  <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="dash-card">
          <h3 className="dash-card-title">Notes</h3>
          <p className="dash-text-muted">
            This page is mock-only for now. When backend integration is added, this module will pull real tax filings and
            deductions data per payroll run.
          </p>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default TaxesPage

