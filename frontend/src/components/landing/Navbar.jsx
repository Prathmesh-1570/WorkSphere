import { useEffect, useState } from 'react'
import { FiMenu, FiX } from 'react-icons/fi'

const links = [
  { label: 'Features', target: '#features' },
  { label: 'Solutions', target: '#solutions' },
  { label: 'Pricing', target: '#pricing' },
  { label: 'Resources', target: '#resources' },
  { label: 'Contact', target: '#contact' }
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Track active section using IntersectionObserver
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-100px 0px -50% 0px',
      threshold: 0
    }

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id)
        }
      })
    }

    const observer = new IntersectionObserver(observerCallback, observerOptions)

    const sections = document.querySelectorAll('section[id], footer[id]')
    sections.forEach((section) => observer.observe(section))

    return () => {
      sections.forEach((section) => observer.unobserve(section))
    }
  }, [])

  const navigateTo = (item) => {
    if (item.isRoute) {
      window.location.href = item.target
    } else {
      const section = document.querySelector(item.target)
      if (section) {
        const navbarHeight = 80
        const elementPosition = section.getBoundingClientRect().top
        const offsetPosition = elementPosition + window.pageYOffset - navbarHeight
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        })
      }
    }
    setMenuOpen(false)
  }

  return (
    <header className={`lp-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="lp-navbar-inner">
        <a href="#home" className="lp-logo">
          <span>WS</span>
          <strong>WorkSphere</strong>
        </a>

        <nav className={`lp-nav ${menuOpen ? 'open' : ''}`}>
          {links.map((item) => (
            <button 
              key={item.label} 
              type="button" 
              className={`lp-nav-link ${activeSection === item.target.replace('#', '') ? 'active' : ''}`}
              onClick={() => navigateTo(item)}
            >
              {item.label}
            </button>
          ))}
          <a href="/login" className="lp-btn lp-btn-secondary lp-mobile-cta">
            Login
          </a>
          <a href="/register" className="lp-btn lp-btn-primary lp-mobile-cta">
            Get Started
          </a>
        </nav>

        <div className="lp-navbar-actions">
          <a href="/login" className="lp-btn lp-btn-secondary lp-desktop-cta">
            Login
          </a>
          <a href="/register" className="lp-btn lp-btn-primary lp-desktop-cta">
            Get Started
          </a>
          <button type="button" className="lp-menu-btn" onClick={() => setMenuOpen((prev) => !prev)}>
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
