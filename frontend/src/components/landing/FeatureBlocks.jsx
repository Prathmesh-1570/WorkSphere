const blocks = [
  {
    title: 'Automated time tracking',
    text: 'Monitor work hours and activity patterns without disrupting workflow.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=960&h=540&fit=crop&q=80',
    reverse: false
  },
  {
    title: 'Unified team workspace',
    text: 'Centralize employee records, assignments, and performance in one place.',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=960&h=540&fit=crop&q=80',
    reverse: true
  },
  {
    title: 'Real-time analytics',
    text: 'Visual dashboards with exportable reports for strategic planning.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=960&h=540&fit=crop&q=80',
    reverse: false
  }
]

function FeatureBlocks() {
  return (
    <section className="lp-feature-blocks">
      {blocks.map((block, index) => (
        <article key={index} className={`lp-feature-block ${block.reverse ? 'reverse' : ''}`}>
          <div className="lp-block-content">
            <h2>{block.title}</h2>
            <p>{block.text}</p>
          </div>
          <div className="lp-block-visual">
            <img src={block.image} alt={block.title} loading="lazy" />
          </div>
        </article>
      ))}
    </section>
  )
}

export default FeatureBlocks
