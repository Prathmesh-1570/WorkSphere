export const toNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export const formatINR = (value, options = {}) => {
  const amount = toNumber(value, 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options
  }).format(amount)
}

export const taxPercentage = (taxAmount, grossAmount) => {
  const gross = toNumber(grossAmount, 0)
  if (gross <= 0) return 0
  const tax = toNumber(taxAmount, 0)
  return (tax / gross) * 100
}
