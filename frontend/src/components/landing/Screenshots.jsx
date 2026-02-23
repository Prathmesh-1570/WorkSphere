const shots = [
  {
    title: 'Dashboard Overview',
    subtitle: 'Real-time insights at a glance',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=720&h=420&fit=crop&q=80'
  },
  {
    title: 'Time Tracking Interface',
    subtitle: 'Log hours and monitor activity',
    image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=720&h=420&fit=crop&q=80'
  },
  {
    title: 'Team Management View',
    subtitle: 'Organize employees and departments',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=720&h=420&fit=crop&q=80'
  },
  {
    title: 'Reports & Analytics',
    subtitle: 'Export insights and visualize trends',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=720&h=420&fit=crop&q=80'
  }
]

function Screenshots() {
  return (
    <section className="lp-section" id="preview">
      <div className="lp-section-head">
        <h2>Modern interface designed for productivity</h2>
      </div>
      <div className="lp-shot-grid">
        {shots.map((shot) => (
          <article className="lp-shot-card" key={shot.title}>
            <img className="lp-shot-placeholder" src={shot.image} alt={shot.title} loading="lazy" />
            <h3>{shot.title}</h3>
            <p>{shot.subtitle}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Screenshots
