import Navbar from '../../components/landing/Navbar'
import Hero from '../../components/landing/Hero'
import LogoStrip from '../../components/landing/LogoStrip'
import Features from '../../components/landing/Features'
import FeatureBlocks from '../../components/landing/FeatureBlocks'
import Solutions from '../../components/landing/Solutions'
import Testimonials from '../../components/landing/Testimonials'
import Pricing from '../../components/landing/Pricing'
import FAQ from '../../components/landing/FAQ'
import Footer from '../../components/landing/Footer'
import Reveal from '../../components/landing/Reveal'
import '../../styles/landing.css'

function LandingPage() {
  return (
    <div className="landing-shell">
      <Navbar />
      <main className="lp-page">
        <Reveal>
          <Hero />
        </Reveal>
        <Reveal>
          <LogoStrip />
        </Reveal>
        <Reveal>
          <Features />
        </Reveal>
        <Reveal>
          <FeatureBlocks />
        </Reveal>
        <Reveal>
          <Solutions />
        </Reveal>
        <Reveal>
          <Testimonials />
        </Reveal>
        <Reveal>
          <Pricing />
        </Reveal>
        <Reveal>
          <FAQ />
        </Reveal>
      </main>
      <Footer />
    </div>
  )
}

export default LandingPage
