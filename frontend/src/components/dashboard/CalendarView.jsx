import { useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

function CalendarView({ shifts = [] }) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate()

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay()

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December']

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const getShiftsForDate = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return shifts.filter(s => s.date === dateStr)
  }

  return (
    <div className="dash-calendar">
      <div className="dash-calendar-header">
        <h3 className="dash-calendar-title">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <div className="dash-calendar-nav">
          <button onClick={prevMonth} className="dash-calendar-btn">
            <FiChevronLeft />
          </button>
          <button onClick={nextMonth} className="dash-calendar-btn">
            <FiChevronRight />
          </button>
        </div>
      </div>

      <div className="dash-calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="dash-calendar-day-header">{day}</div>
        ))}

        {[...Array(firstDayOfMonth)].map((_, i) => (
          <div key={`empty-${i}`} className="dash-calendar-day empty"></div>
        ))}

        {[...Array(daysInMonth)].map((_, i) => {
          const day = i + 1
          const dayShifts = getShiftsForDate(day)
          const isToday = day === new Date().getDate() && 
            currentDate.getMonth() === new Date().getMonth() &&
            currentDate.getFullYear() === new Date().getFullYear()

          return (
            <div
              key={day}
              className={`dash-calendar-day ${isToday ? 'today' : ''} ${dayShifts.length > 0 ? 'has-shifts' : ''}`}
            >
              <div className="dash-day-number">{day}</div>
              {dayShifts.length > 0 && (
                <div className="dash-day-shifts">
                  <span className="dash-shift-count">{dayShifts.length} shifts</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default CalendarView
