const companies = [
  { name: 'Shopify', logo: 'https://cdn.worldvectorlogo.com/logos/shopify.svg' },
  { name: 'Slack', logo: 'https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg' },
  { name: 'Spotify', logo: 'https://cdn.worldvectorlogo.com/logos/spotify-2.svg' },
  { name: 'Stripe', logo: 'https://cdn.worldvectorlogo.com/logos/stripe-4.svg' },
  { name: 'Atlassian', logo: 'https://cdn.worldvectorlogo.com/logos/atlassian-1.svg' },
  { name: 'Dropbox', logo: 'https://cdn.worldvectorlogo.com/logos/dropbox-1.svg' },
  { name: 'GitHub', logo: 'https://cdn.worldvectorlogo.com/logos/github-icon-1.svg' },
  { name: 'Zoom', logo: 'https://cdn.worldvectorlogo.com/logos/zoom-communications.svg' }
]

function LogoStrip() {
  return (
    <section className="lp-logo-strip">
      <p className="lp-trust-text">Trusted by teams worldwide</p>
      <div className="lp-logo-scroll-container">
        <div className="lp-logo-scroll">
          {companies.map((company, index) => (
            <div key={`${company.name}-${index}`} className="lp-company-logo">
              <img src={company.logo} alt={company.name} />
            </div>
          ))}
          {/* Duplicate for seamless loop */}
          {companies.map((company, index) => (
            <div key={`${company.name}-duplicate-${index}`} className="lp-company-logo">
              <img src={company.logo} alt={company.name} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default LogoStrip
