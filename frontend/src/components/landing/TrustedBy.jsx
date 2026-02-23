const companies = ['AaravTech', 'NexaWorks', 'IndiOps', 'TaskMitra', 'ScaleHive', 'Pragati Labs']

const stats = [
  { label: 'Active Indian Teams', value: '1,200+' },
  { label: 'Monthly Work Logs', value: '18L+' },
  { label: 'Customer Rating', value: '4.8/5' }
]

function TrustedBy() {
  return (
    <section className="lp-trusted" id="solutions">
      <p>Trusted by Indian companies, startups, agencies, and enterprise operations teams.</p>
      <div className="lp-logo-grid">
        {companies.map((company) => (
          <span key={company}>{company}</span>
        ))}
      </div>
      <div className="lp-stat-grid">
        {stats.map((item) => (
          <article key={item.label}>
            <strong>{item.value}</strong>
            <small>{item.label}</small>
          </article>
        ))}
      </div>
    </section>
  )
}

export default TrustedBy
