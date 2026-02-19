const activities = [
  { id: 1, text: 'New leave request submitted by Aarav Sharma', time: '5 min ago' },
  { id: 2, text: 'Task assigned to Operations Team', time: '12 min ago' },
  { id: 3, text: 'Employee profile updated: Riya Patel', time: '25 min ago' },
  { id: 4, text: 'Shift change request approved', time: '45 min ago' }
]

function ActivityPanel() {
  return (
    <section className="panel">
      <div className="panel__header">
        <h3>Recent Activity</h3>
      </div>
      <ul className="activity-list">
        {activities.map((item) => (
          <li key={item.id}>
            <p>{item.text}</p>
            <span>{item.time}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ActivityPanel
