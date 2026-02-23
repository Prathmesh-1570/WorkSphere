import { useContext } from 'react'
import UpgradeContext from '../context/UpgradeContext'

export function useUpgrade() {
  const ctx = useContext(UpgradeContext)
  if (!ctx) {
    throw new Error('useUpgrade must be used within UpgradeProvider')
  }
  return ctx
}

