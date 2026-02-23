import { FiCheck } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'

const plans = [
  {
    id: 'all-in-one',
    name: 'Enterprise',
    color: '#22c3d1',
    bgColor: '#22c3d1',
    description: 'Complete workforce management platform.',
    features: [
      'Employee Scheduling & Management',
      'Payroll Processing & Tax Filing',
      'Time & Attendance Tracking',
      'Employee Self-Service Portal',
      'Performance Management',
      'Mobile App Access'
    ]
  },
  {
    id: 'scheduling',
    name: 'Scheduling',
    color: '#4a9fd8',
    bgColor: '#ffffff',
    description: 'Get the right number of staff working in the right place, at the right time.',
    features: [
      'Employee Scheduling',
      'Labor Forecasting',
      'Communications',
      'Shift Management',
      'Employee App'
    ]
  },
  {
    id: 'payroll',
    name: 'Payroll',
    color: '#e95f5c',
    bgColor: '#ffffff',
    description: 'Approve timesheets and process pay for your entire workforce.',
    features: [
      'Full Service Payroll',
      'Time & Attendance',
      'Wage & Hour Automation',
      'Tax Filing',
      'Benefits Management'
    ]
  },
  {
    id: 'hr',
    name: 'HR',
    color: '#8b5cf6',
    bgColor: '#ffffff',
    description: 'Manage employee details and retain top talent in a streamlined system.',
    features: [
      'Onboarding & Offboarding',
      'HRIS & Self-Service',
      'Time & Attendance',
      'Performance',
      'Applicant Tracking'
    ]
  }
]

function Pricing() {
  const navigate = useNavigate()
  const featuredPlan = plans[0]

  const handleSelectPlan = (planId) => {
    sessionStorage.setItem('selectedPlan', planId)
    navigate(`/register?plan=${encodeURIComponent(planId)}#signup`)
  }

  return (
    <section className="lp-section lp-pricing-section" id="pricing" style={{ background: 'linear-gradient(135deg, #f0f9fb 0%, #e0f7f4 100%)', padding: '2.5rem 2rem' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0' }}>
        {/* Plan Title and Description */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{
            fontSize: '1.8rem',
            fontWeight: '700',
            color: '#1fb2d1',
            marginBottom: '0.8rem',
            letterSpacing: '-0.5px'
          }}>
            {featuredPlan.name}
          </h2>
          <p style={{
            fontSize: '0.95rem',
            color: '#0f172a',
            lineHeight: '1.5',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            {featuredPlan.description}
          </p>
        </div>

        {/* Features Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.2rem',
          marginBottom: '2rem'
        }}>
          {featuredPlan.features.map((feature) => (
            <div key={feature} style={{
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'flex-start',
              padding: '1rem',
              backgroundColor: '#ffffff',
              borderRadius: '10px',
              border: '2px solid #e0f7f4',
              boxShadow: '0 2px 8px rgba(31, 178, 209, 0.08)'
            }}>
              <div style={{
                flexShrink: 0,
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: '#e0f7f4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: '2px'
              }}>
                <FiCheck size={14} color="#1fb2d1" />
              </div>
              <span style={{
                fontSize: '0.9rem',
                color: '#475569',
                lineHeight: '1.4'
              }}>
                {feature}
              </span>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div style={{ textAlign: 'center' }}>
          <button
            type="button"
            className="lp-price-button"
            onClick={() => handleSelectPlan(featuredPlan.id)}
            style={{
              background: 'linear-gradient(135deg, #1fb2d1 0%, #0ea5a5 100%)',
              color: '#ffffff',
              padding: '1rem 2.8rem',
              borderRadius: '10px',
              fontSize: '0.95rem',
              fontWeight: '600',
              cursor: 'pointer',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              transition: 'all 0.3s ease',
              boxShadow: '0 8px 25px rgba(31, 178, 209, 0.2)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)'
              e.target.style.boxShadow = '0 12px 32px rgba(31, 178, 209, 0.28)'
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = '0 8px 25px rgba(31, 178, 209, 0.2)'
            }}
          >
            Get Started Today
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7 4l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}

export default Pricing
