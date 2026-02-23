function Hero() {
  return (
    <section id="home" className="lp-hero">
      <div className="lp-hero-content">
        <h1>Workforce management<br />made simple</h1>
        <p>
          Track time, manage tasks, and measure performance—all in one platform.
        </p>
        <div className="lp-hero-actions">
          <a href="/register" className="lp-btn lp-btn-primary">
            Start Free Trial
          </a>
          <a href="/register" className="lp-btn lp-btn-secondary">
            Book Demo
          </a>
        </div>
        <div className="lp-hero-trust">
          ✓ 14-day free trial · No credit card required · Setup in 5 minutes
        </div>
      </div>

      <div className="lp-hero-visual" aria-label="Product dashboard mockup">
        <img
          className="lp-hero-image"
          src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&h=620&fit=crop&q=80"
          alt="WorkSphere dashboard preview"
        />
      </div>
    </section>
  )
}

export default Hero
