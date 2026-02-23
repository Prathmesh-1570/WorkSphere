import { FiActivity, FiLink2, FiPieChart, FiTarget } from 'react-icons/fi'

const steps = [
  { icon: FiLink2, title: 'Connect your team', description: 'Set up departments, roles, and access in minutes.' },
  { icon: FiActivity, title: 'Track work activity', description: 'Capture tasks, hours, and execution status automatically.' },
  { icon: FiPieChart, title: 'Analyze performance', description: 'Use dashboards and reports to identify trends and gaps.' },
  { icon: FiTarget, title: 'Improve productivity', description: 'Take action with workload balancing and goal-driven insights.' }
]

function HowItWorks() {
  return (
    <section className="lp-section">
      <div className="lp-section-head">
        <p className="lp-kicker">How it works</p>
        <h2>From setup to measurable productivity impact</h2>
      </div>
      <div className="lp-step-grid">
        {steps.map((step, index) => {
          const Icon = step.icon
          return (
            <article className="lp-step" key={step.title}>
              <span className="lp-step-index">0{index + 1}</span>
              <div className="lp-icon-wrap">
                <Icon />
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default HowItWorks
