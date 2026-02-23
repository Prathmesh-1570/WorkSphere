const solutions = [
  {
    title: 'Remote Teams',
    text: 'Real-time tracking and collaboration for distributed workforces.',
    icon: '🌐'
  },
  {
    title: 'Agencies',
    text: 'Project management and billable hour tracking.',
    icon: '🎯'
  },
  {
    title: 'Enterprises',
    text: 'Advanced permissions and custom integrations.',
    icon: '🏢'
  },
  {
    title: 'Startups',
    text: 'Simple workforce tracking and goal management.',
    icon: '🚀'
  }
]

function Solutions() {
  return (
    <section className="lp-section" id="solutions">
      <div className="lp-section-head">
        <h2>Built for every team</h2>
      </div>
      <div className="lp-solutions-grid">
        {solutions.map((item) => (
          <article key={item.title} className="lp-solution-card">
            <span className="lp-solution-icon">{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Solutions
