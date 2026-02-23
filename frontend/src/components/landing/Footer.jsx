import { FiLinkedin, FiMail, FiTwitter, FiInstagram, FiPhone } from 'react-icons/fi'

function Footer() {
  return (
    <footer className="lp-footer" id="contact">
      <div className="lp-footer-container">
        <div className="lp-footer-top">
          <div className="lp-footer-brand">
            <div className="lp-footer-logo">
              <span className="lp-logo-icon">W</span>
              <h3>WorkSphere</h3>
            </div>
            <p className="lp-footer-tagline">
              Intelligent workforce management for modern businesses.
            </p>
            <div className="lp-socials">
              <a href="https://twitter.com/worksphere" target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="lp-social-link">
                <FiTwitter />
              </a>
              <a href="https://linkedin.com/company/worksphere" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="lp-social-link">
                <FiLinkedin />
              </a>
              <a href="https://instagram.com/worksphere" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="lp-social-link">
                <FiInstagram />
              </a>
              <a href="mailto:hello@worksphere.in" aria-label="Email" className="lp-social-link">
                <FiMail />
              </a>
            </div>
          </div>
          
          <div className="lp-footer-links">
            <div className="lp-footer-column">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#preview">Screenshots</a>
              <a href="#pricing">Pricing</a>
              <a href="#solutions">Solutions</a>
              <a href="/integrations">Integrations</a>
              <a href="/security">Security</a>
            </div>
            
            <div className="lp-footer-column">
              <h4>Company</h4>
              <a href="/about">About Us</a>
              <a href="/careers">Careers</a>
              <a href="/partners">Partners</a>
              <a href="/press">Press Kit</a>
              <a href="#contact">Contact</a>
            </div>
            
            <div className="lp-footer-column">
              <h4>Resources</h4>
              <a href="/help">Help Center</a>
              <a href="/blog">Blog</a>
              <a href="/docs">API Docs</a>
              <a href="/community">Community</a>
              <a href="/templates">Templates</a>
            </div>
            
            <div className="lp-footer-column">
              <h4>Support</h4>
              <div className="lp-contact-info">
                <div className="lp-contact-item">
                  <FiMail className="lp-contact-icon" />
                  <a href="mailto:hello@worksphere.in">hello@worksphere.in</a>
                </div>
                <div className="lp-contact-item">
                  <FiPhone className="lp-contact-icon" />
                  <a href="tel:+918045678900">+91 80 4567 8900</a>
                </div>
                <p className="lp-support-hours">Mon–Sat, 9 AM to 7 PM IST</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="lp-footer-bottom">
          <p className="lp-copyright">
            © {new Date().getFullYear()} WorkSphere. All rights reserved.
          </p>
          <div className="lp-footer-legal">
            <a href="/privacy">Privacy Policy</a>
            <span className="lp-separator">•</span>
            <a href="/terms">Terms of Service</a>
            <span className="lp-separator">•</span>
            <a href="/cookies">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
