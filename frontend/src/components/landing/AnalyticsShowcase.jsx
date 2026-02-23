function AnalyticsShowcase() {
  return (
    <section className="lp-analytics-showcase">
      <div className="lp-showcase-content">
        <h2>Data-driven decisions</h2>
        <p>
          Track metrics, identify trends, and forecast workload with powerful dashboards.
        </p>
        <div className="lp-metrics">
          <div className="lp-metric">
            <strong>+34%</strong>
            <span>Avg. productivity increase</span>
          </div>
          <div className="lp-metric">
            <strong>12hrs</strong>
            <span>Saved per week/team</span>
          </div>
          <div className="lp-metric">
            <strong>98%</strong>
            <span>Task visibility coverage</span>
          </div>
        </div>
      </div>
      <div className="lp-showcase-visual">
        <img
          src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=920&h=520&fit=crop&q=80"
          alt="Analytics dashboard"
          loading="lazy"
        />
      </div>
    </section>
  )
}

export default AnalyticsShowcase
