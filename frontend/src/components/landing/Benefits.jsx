import { FiAward, FiDollarSign, FiEye, FiTrendingUp } from 'react-icons/fi'

const benefits = [
  { icon: FiTrendingUp, title: 'Improve team productivity', text: 'Keep teams focused with measurable outputs.' },
  { icon: FiDollarSign, title: 'Save operational time', text: 'Reduce manual tracking and repetitive admin work.' },
  { icon: FiEye, title: 'Better workforce visibility', text: 'See task, time, and performance status instantly.' },
  { icon: FiAward, title: 'Data-driven decisions', text: 'Use reports and trends to plan confidently.' }
]

function Benefits() {
  return (
    <section className="lp-section">
      <div className="lp-section-head">
        <h2>Drive measurable results</h2>
      </div>
      <div className="lp-benefit-grid">
        {benefits.map((item) => {
          const Icon = item.icon
          return (
            <article key={item.title} className="lp-benefit-card">
              <div className="lp-icon-wrap">
                <Icon />
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default Benefits
