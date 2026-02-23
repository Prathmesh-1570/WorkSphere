const testimonials = [
  {
    category: 'OPERATIONS',
    name: 'Dan Cohen',
    company: 'Amenity Collective',
    quote: '"WorkSphere\'s alert system and native dashboards help us identify real-time challenges – managers understand exactly where their workforce is at all times and where they need to fill gaps."',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&q=80'
  },
  {
    category: 'HUMAN RESOURCES',
    name: 'Nicole Grube',
    company: 'LI\'Vun.Ld',
    quote: '"When it comes to human resources, WorkSphere has really streamlined and made things easier for our employees, for our managers, and for our administrators across all levels."',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&q=80'
  },
  {
    category: 'FINANCE',
    name: 'Christine Kavic',
    company: 'Lake Elsinore',
    quote: '"WorkSphere gives us the ability to really dive deep into individual labor costs and cashflow projections – we\'re able to dissect different locations and teams to find out where our pain points might be."',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&q=80'
  },
  {
    category: 'PAYROLL',
    name: 'Elizabeth Watts',
    company: 'COVIDCheck',
    quote: '"Being able to pull accurate timesheets and reports allows us to quickly process payroll – the speed at which we\'re able to do things now is so much better."',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&q=80'
  },
  {
    category: 'IT',
    name: 'Steven Fickus',
    company: 'Amenity Collective',
    quote: '"WorkSphere\'s interface allows our operations team to go in and modify things when they need to without having to rely on the IT team."',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&q=80'
  },
  {
    category: 'C-SUITE',
    name: 'Jeff Shipman',
    company: 'Heartline Fitness',
    quote: '"WorkSphere gives me a direct connection to the field – this transparency helps our retention and employee experience, ultimately creating more loyalty."',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&q=80'
  }
]

function Testimonials() {
  return (
    <section className="lp-section lp-testimonials-section" id="testimonials">
      <div className="lp-section-head">
        <h2>Trusted by industry leaders</h2>
      </div>
      <div className="lp-testimonial-grid">
        {testimonials.map((item) => (
          <article key={item.name} className="lp-testimonial-card">
            <div className="lp-testimonial-category">{item.category}</div>
            <div className="lp-testimonial-content">
              <img src={item.image} alt={item.name} className="lp-testimonial-avatar" />
              <div className="lp-testimonial-text">
                <p>{item.quote}</p>
                <div className="lp-testimonial-author">
                  <strong>{item.name}</strong>
                  <span>{item.company}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Testimonials
