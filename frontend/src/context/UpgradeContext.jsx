import { createContext, useCallback, useMemo, useState } from 'react'

const UpgradeContext = createContext(null)

export function UpgradeProvider({ children }) {
  const [state, setState] = useState({
    open: false,
    lockedModule: null,
    lockedModuleLabel: '',
    fromPlan: 'all-in-one',
    targetPlan: 'all-in-one'
  })

  const openUpgrade = useCallback((payload) => {
    setState({
      open: true,
      lockedModule: payload.lockedModule || null,
      lockedModuleLabel: payload.lockedModuleLabel || 'This feature',
      fromPlan: payload.fromPlan || 'all-in-one',
      targetPlan: payload.targetPlan || 'all-in-one'
    })
  }, [])

  const closeUpgrade = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }))
  }, [])

  const value = useMemo(() => ({ ...state, openUpgrade, closeUpgrade }), [state, openUpgrade, closeUpgrade])

  return <UpgradeContext.Provider value={value}>{children}</UpgradeContext.Provider>
}

export default UpgradeContext

