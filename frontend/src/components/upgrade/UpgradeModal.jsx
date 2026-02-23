import { FiArrowUpRight, FiLock, FiX } from 'react-icons/fi'
import { useUpgrade } from '../../hooks/useUpgrade'
import { PLAN_LABELS, getUpgradeCopy, normalizePlan } from '../../utils/plan'
import { useAuth } from '../../hooks/useAuth'

function UpgradeModal() {
  const { open, closeUpgrade, fromPlan, targetPlan, lockedModuleLabel } = useUpgrade()
  const { setPlan } = useAuth()

  if (!open) return null

  const copy = getUpgradeCopy({ fromPlan, lockedModuleLabel })
  const normalizedTarget = normalizePlan(targetPlan)

  const onUpgrade = () => {
    // Mock: immediately "upgrades" the user plan locally.
    sessionStorage.setItem('selectedPlan', normalizedTarget)
    setPlan(normalizedTarget)
    closeUpgrade()
  }

  return (
    <div className="dash-modal-overlay" role="dialog" aria-modal="true">
      <div className="dash-modal">
        <div className="dash-modal-header">
          <div className="dash-modal-title">
            <span className="dash-modal-icon">
              <FiLock />
            </span>
            <div>
              <h3>{copy.title}</h3>
              <p>{copy.subtitle}</p>
            </div>
          </div>
          <button type="button" className="dash-icon-btn" onClick={closeUpgrade} aria-label="Close">
            <FiX />
          </button>
        </div>

        <div className="dash-modal-body">
          <div className="dash-upgrade-grid">
            <div className="dash-upgrade-card">
              <h4>Recommended upgrade</h4>
              <p className="dash-upgrade-plan">
                {PLAN_LABELS[normalizedTarget] || 'All-in-One'} Plan
              </p>
              <ul className="dash-upgrade-list">
                {copy.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="dash-upgrade-card subtle">
              <h4>What happens next?</h4>
              <p className="dash-text-muted">
                This is a mock subscription flow for now. Clicking Upgrade will update your local session and unlock the module.
              </p>
              <div className="dash-upgrade-meta">
                <div>
                  <span className="dash-upgrade-k">Current</span>
                  <span className="dash-upgrade-v">{PLAN_LABELS[normalizePlan(fromPlan)]}</span>
                </div>
                <div>
                  <span className="dash-upgrade-k">After upgrade</span>
                  <span className="dash-upgrade-v">{PLAN_LABELS[normalizedTarget]}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="dash-modal-footer">
          <button type="button" className="dash-btn dash-btn-secondary" onClick={closeUpgrade}>
            Not now
          </button>
          <button type="button" className="dash-btn dash-btn-primary" onClick={onUpgrade}>
            Upgrade plan <FiArrowUpRight />
          </button>
        </div>
      </div>
    </div>
  )
}

export default UpgradeModal

