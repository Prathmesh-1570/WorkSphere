import { useMemo, useState } from 'react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Table from '../../components/common/Table'
import { useApp } from '../../hooks/useApp'

const initialSchedule = {
  employee: '',
  department: '',
  shift: 'Morning',
  date: '',
  workload: 50
}

const calendarDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function SchedulePage() {
  const { schedules, upsertSchedule } = useApp()
  const [form, setForm] = useState(initialSchedule)

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: name === 'workload' ? Number(value) : value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    await upsertSchedule(form)
    setForm(initialSchedule)
  }

  const dailyCount = useMemo(() => {
    const map = new Map(calendarDays.map((day) => [day, 0]))
    schedules.forEach((item) => {
      const date = new Date(item.date)
      const day = date.toLocaleDateString('en-US', { weekday: 'short' })
      if (map.has(day)) {
        map.set(day, map.get(day) + 1)
      }
    })
    return calendarDays.map((day) => ({ day, shifts: map.get(day) }))
  }, [schedules])

  const columns = [
    { key: 'employee', label: 'Employee' },
    { key: 'department', label: 'Department' },
    { key: 'shift', label: 'Shift' },
    { key: 'date', label: 'Date' },
    {
      key: 'workload',
      label: 'Workload',
      render: (value) => <Badge text={`${value}%`} type={value > 80 ? 'warning' : 'success'} />
    }
  ]

  return (
    <div className="stack-lg">
      <section className="card form-card">
        <h3>Shift Scheduling</h3>
        <form onSubmit={onSubmit} className="form-grid two-columns">
          <Input label="Employee" name="employee" value={form.employee} onChange={onChange} required />
          <Input label="Department" name="department" value={form.department} onChange={onChange} required />
          <Input
            label="Shift"
            name="shift"
            as="select"
            value={form.shift}
            onChange={onChange}
            options={[
              { label: 'Morning', value: 'Morning' },
              { label: 'Evening', value: 'Evening' },
              { label: 'Night', value: 'Night' }
            ]}
          />
          <Input label="Date" name="date" type="date" value={form.date} onChange={onChange} required />
          <Input
            label="Workload (%)"
            name="workload"
            type="number"
            min="0"
            max="100"
            value={form.workload}
            onChange={onChange}
          />
          <div className="inline-actions form-full-width">
            <Button type="submit">Add Shift</Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h3>Weekly Calendar View</h3>
        <div className="schedule-calendar">
          {dailyCount.map((item) => (
            <article key={item.day} className="calendar-day">
              <h4>{item.day}</h4>
              <p>{item.shifts} shifts</p>
            </article>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>Employee Workload Display</h3>
        <div className="workload-list">
          {schedules.map((item) => (
            <div className="workload-item" key={item.id}>
              <div>
                <strong>{item.employee}</strong>
                <p className="muted">
                  {item.department} • {item.shift} • {item.date}
                </p>
              </div>
              <div className="workload-bar">
                <span style={{ width: `${item.workload}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <Table columns={columns} rows={schedules} total={schedules.length} page={1} pageSize={schedules.length || 1} />
    </div>
  )
}

export default SchedulePage
